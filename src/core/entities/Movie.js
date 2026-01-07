const AppError = require('../errors/AppError');

class Movie {
  constructor({ year, title, studios, producers, winner }) {
    this.validateYear(year);
    this.validateTitle(title);
    this.validateProducers(producers);
    
    this.year = parseInt(year);
    this.title = title.trim();
    this.studios = studios ? studios.trim() : '';
    this.producers = producers.trim();
    this.winner = Boolean(winner);
  }

  validateYear(year) {
    const currentYear = new Date().getFullYear();
    const numericYear = parseInt(year);
    
    if (!year || isNaN(numericYear) || numericYear < 1900 || numericYear > currentYear + 5) {
      throw new AppError(`Ano inválido: ${year}. Deve estar entre 1900 e ${currentYear + 5}`, 400);
    }
  }

  validateTitle(title) {
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw new AppError('Título é obrigatório e deve ser uma string não vazia', 400);
    }
  }

  validateProducers(producers) {
    if (!producers || typeof producers !== 'string' || producers.trim().length === 0) {
      throw new AppError('Produtores são obrigatórios', 400);
    }
  }

  getProducerNames() {
    return this.producers
      .split(/, | and /g)
      .map(name => name.trim())
      .filter(name => name.length > 0);
  }

  isWinner() {
    return this.winner === true;
  }

  toJSON() {
    return {
      year: this.year,
      title: this.title,
      studios: this.studios,
      producers: this.producers,
      winner: this.winner
    };
  }
}

module.exports = Movie;