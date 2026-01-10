const { db } = require('./database');
const IMovieRepository = require('../../core/repositories/IMovieRepository');
const Movie = require('../../core/entities/Movie');
const AppError = require('../../core/errors/AppError');
const logger = require('../utils/logger');

class SqliteMovieRepository extends IMovieRepository {
  async save(movie) {
    try {
      if (!(movie instanceof Movie)) {
        throw new AppError('Object must be a Movie instance', 400);
      }

      const [id] = await db('movies').insert(movie.toJSON());
      logger.debug(`Movie saved with ID: ${id}`, { title: movie.title, year: movie.year });
      return id;
    } catch (error) {
      logger.error(`Error saving movie: ${error.message}`, { movie: movie.toJSON() });
      throw error;
    }
  }

  async findAllWinners() {
    try {
      const winners = await db('movies')
        .where({ winner: true })
        .select('producers', 'year')
        .orderBy('year', 'asc');

      logger.debug(`Found ${winners.length} winning movies`);
      return winners;
    } catch (error) {
      logger.error(`Error fetching winners: ${error.message}`);
      throw new AppError('Internal error fetching winning movies', 500);
    }
  }

  async findById(id) {
    try {
      const movie = await db('movies').where({ id }).first();
      return movie ? new Movie(movie) : null;
    } catch (error) {
      logger.error(`Error fetching movie by ID ${id}: ${error.message}`);
      throw new AppError('Internal error fetching movie', 500);
    }
  }

  async findByYear(year) {
    try {
      const movies = await db('movies')
        .where({ year })
        .select('*');

      return movies.map(movie => new Movie(movie));
    } catch (error) {
      logger.error(`Error fetching movies from year ${year}: ${error.message}`);
      throw new AppError('Internal error fetching movies by year', 500);
    }
  }

  async count() {
    try {
      const [{ count }] = await db('movies').count('* as count');
      return count;
    } catch (error) {
      logger.error(`Error counting movies: ${error.message}`);
      throw new AppError('Internal error counting movies', 500);
    }
  }
}

const movieRepository = new SqliteMovieRepository();

module.exports = movieRepository;