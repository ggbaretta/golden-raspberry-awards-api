const fs = require('fs');
const csv = require('csv-parser');
const movieRepository = require('../db/MovieRepository');
const Movie = require('../../core/entities/Movie');
const AppError = require('../../core/errors/AppError');
const logger = require('./logger');
const config = require('../../config');

class CsvLoader {
  static async load(filePath = config.csv.path) {
    const start = Date.now();
    
    try {
      await this.validateFile(filePath);
      
      logger.info(`Iniciando carga do CSV: ${filePath}`);
      
      const results = [];
      const errors = [];
      
      return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv({ separator: config.csv.separator }))
          .on('data', (data) => {
            try {
              this.validateCsvRow(data);
              results.push(data);
            } catch (error) {
              errors.push({
                row: results.length + 1,
                data,
                error: error.message
              });
            }
          })
          .on('end', async () => {
            try {
              if (errors.length > 0) {
                logger.warn(`${errors.length} linhas com erro encontradas no CSV`, { errors: errors.slice(0, 5) });
              }

              if (results.length === 0) {
                throw new AppError('Nenhum dado válido encontrado no CSV', 400);
              }

              await this.processMovies(results);
              
              const duration = Date.now() - start;
              logger.info(`Carga do CSV finalizada com sucesso em ${duration}ms`, {
                totalRows: results.length,
                errorRows: errors.length,
                duration
              });
              
              resolve({
                processed: results.length,
                errors: errors.length,
                duration
              });
            } catch (error) {
              logger.error(`Erro no processamento do CSV: ${error.message}`);
              reject(error);
            }
          })
          .on('error', (error) => {
            logger.error(`Erro na leitura do CSV: ${error.message}`);
            reject(new AppError(`Erro na leitura do arquivo CSV: ${error.message}`, 500));
          });
      });
    } catch (error) {
      logger.error(`Falha na carga do CSV: ${error.message}`);
      throw error;
    }
  }

  static async validateFile(filePath) {
    if (!filePath) {
      throw new AppError('Caminho do arquivo CSV não fornecido', 400);
    }

    if (!fs.existsSync(filePath)) {
      throw new AppError(`Arquivo CSV não encontrado: ${filePath}`, 404);
    }

    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      throw new AppError('Arquivo CSV está vazio', 400);
    }

    const maxSize = 50 * 1024 * 1024; // 50MB
    if (stats.size > maxSize) {
      throw new AppError(`Arquivo CSV muito grande. Máximo permitido: ${maxSize / 1024 / 1024}MB`, 400);
    }
  }

  static validateCsvRow(row) {
    const requiredFields = ['year', 'title', 'producers'];
    
    for (const field of requiredFields) {
      if (!row[field] || row[field].trim() === '') {
        throw new Error(`Campo obrigatório ausente: ${field}`);
      }
    }

    const year = parseInt(row.year);
    if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 5) {
      throw new Error(`Ano inválido: ${row.year}`);
    }
  }

  static async processMovies(results) {
    const batchSize = 100;
    let processed = 0;

    for (let i = 0; i < results.length; i += batchSize) {
      const batch = results.slice(i, i + batchSize);
      
      await Promise.all(batch.map(async (row) => {
        try {
          const isWinner = row.winner && row.winner.toLowerCase() === 'yes';

          const movie = new Movie({
            year: parseInt(row.year),
            title: row.title,
            studios: row.studios || '',
            producers: row.producers,
            winner: isWinner
          });

          await movieRepository.save(movie);
          processed++;
        } catch (error) {
          logger.warn(`Erro ao processar filme: ${error.message}`, { row });
        }
      }));

      if (results.length > 1000) {
        logger.debug(`Processados ${Math.min(i + batchSize, results.length)}/${results.length} filmes`);
      }
    }

    logger.info(`${processed} filmes processados com sucesso`);
  }

  static async reload(filePath) {
    logger.info('Recarregando dados do CSV...');
    return this.load(filePath);
  }
}

module.exports = CsvLoader;