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
      const actualFilePath = await this.validateFile(filePath);
      
      logger.info(`Loading CSV: ${actualFilePath}`);
      
      const results = [];
      const errors = [];
      
      return new Promise((resolve, reject) => {
        fs.createReadStream(actualFilePath)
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
                logger.warn(`${errors.length} rows with errors found in CSV`, { errors: errors.slice(0, 5) });
              }

              if (results.length === 0) {
                throw new AppError('No valid data found in CSV', 400);
              }

              await this.processMovies(results);
              
              const duration = Date.now() - start;
              logger.info(`CSV loading completed successfully in ${duration}ms`, {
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
              logger.error(`Error processing CSV: ${error.message}`);
              reject(error);
            }
          })
          .on('error', (error) => {
            logger.error(`Error reading CSV: ${error.message}`);
            reject(new AppError(`Error reading CSV file: ${error.message}`, 500));
          });
      });
    } catch (error) {
      logger.error(`CSV loading failed: ${error.message}`);
      throw error;
    }
  }

  static async validateFile(filePath) {
    if (!filePath) {
      throw new AppError('CSV file path not provided', 400);
    }

    let actualFilePath = filePath;

    if (!fs.existsSync(filePath)) {
      const dir = require('path').dirname(filePath);
      const fileName = require('path').basename(filePath);
      
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir);
        const matchedFile = files.find(file => file.toLowerCase() === fileName.toLowerCase());
        
        if (matchedFile) {
          actualFilePath = require('path').join(dir, matchedFile);
        } else {
          throw new AppError(`CSV file not found: ${filePath}`, 404);
        }
      } else {
        throw new AppError(`CSV file not found: ${filePath}`, 404);
      }
    }

    const stats = fs.statSync(actualFilePath);
    if (stats.size === 0) {
      throw new AppError('CSV file is empty', 400);
    }

    const maxSize = 50 * 1024 * 1024;
    if (stats.size > maxSize) {
      throw new AppError(`CSV file too large. Maximum allowed: ${maxSize / 1024 / 1024}MB`, 400);
    }

    return actualFilePath;
  }

  static validateCsvRow(row) {
    const requiredFields = ['year', 'title', 'producers'];
    
    for (const field of requiredFields) {
      if (!row[field] || row[field].trim() === '') {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    const year = parseInt(row.year);
    if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 5) {
      throw new Error(`Invalid year: ${row.year}`);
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
          logger.warn(`Error processing movie: ${error.message}`, { row });
        }
      }));

      if (results.length > 1000) {
        logger.debug(`Processed ${Math.min(i + batchSize, results.length)}/${results.length} movies`);
      }
    }

    logger.info(`${processed} movies processed successfully`);
  }

  static async reload(filePath) {
    logger.info('Reloading CSV data...');
    return this.load(filePath);
  }
}

module.exports = CsvLoader;