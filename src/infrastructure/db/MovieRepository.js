const { db } = require('./database');
const IMovieRepository = require('../../core/repositories/IMovieRepository');
const Movie = require('../../core/entities/Movie');
const AppError = require('../../core/errors/AppError');
const logger = require('../utils/logger');

class SqliteMovieRepository extends IMovieRepository {
  async save(movie) {
    try {
      if (!(movie instanceof Movie)) {
        throw new AppError('Objeto deve ser uma instância de Movie', 400);
      }

      const [id] = await db('movies').insert(movie.toJSON());
      logger.debug(`Filme salvo com ID: ${id}`, { title: movie.title, year: movie.year });
      return id;
    } catch (error) {
      logger.error(`Erro ao salvar filme: ${error.message}`, { movie: movie.toJSON() });
      throw error;
    }
  }

  async findAllWinners() {
    try {
      const winners = await db('movies')
        .where({ winner: true })
        .select('producers', 'year')
        .orderBy('year', 'asc');

      logger.debug(`Encontrados ${winners.length} filmes vencedores`);
      return winners;
    } catch (error) {
      logger.error(`Erro ao buscar vencedores: ${error.message}`);
      throw new AppError('Erro interno ao buscar filmes vencedores', 500);
    }
  }

  async findById(id) {
    try {
      const movie = await db('movies').where({ id }).first();
      return movie ? new Movie(movie) : null;
    } catch (error) {
      logger.error(`Erro ao buscar filme por ID ${id}: ${error.message}`);
      throw new AppError('Erro interno ao buscar filme', 500);
    }
  }

  async findByYear(year) {
    try {
      const movies = await db('movies')
        .where({ year })
        .select('*');

      return movies.map(movie => new Movie(movie));
    } catch (error) {
      logger.error(`Erro ao buscar filmes do ano ${year}: ${error.message}`);
      throw new AppError('Erro interno ao buscar filmes por ano', 500);
    }
  }

  async count() {
    try {
      const [{ count }] = await db('movies').count('* as count');
      return count;
    } catch (error) {
      logger.error(`Erro ao contar filmes: ${error.message}`);
      throw new AppError('Erro interno ao contar filmes', 500);
    }
  }
}

const movieRepository = new SqliteMovieRepository();

module.exports = movieRepository;