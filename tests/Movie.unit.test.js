const Movie = require('../src/core/entities/Movie');
const AppError = require('../src/core/errors/AppError');

describe('Movie Entity Unit Test', () => {
  const validMovieData = {
    year: 2020,
    title: 'Test Movie',
    studios: 'Test Studios',
    producers: 'Producer A, Producer B',
    winner: true
  };

  it('should create a valid movie instance', () => {
    const movie = new Movie(validMovieData);

    expect(movie.year).toBe(2020);
    expect(movie.title).toBe('Test Movie');
    expect(movie.studios).toBe('Test Studios');
    expect(movie.producers).toBe('Producer A, Producer B');
    expect(movie.winner).toBe(true);
  });

  it('should validate year correctly', () => {
    expect(() => new Movie({ ...validMovieData, year: 1800 }))
      .toThrow(AppError);
    
    expect(() => new Movie({ ...validMovieData, year: 'invalid' }))
      .toThrow(AppError);
    
    expect(() => new Movie({ ...validMovieData, year: null }))
      .toThrow(AppError);
  });

  it('should validate title correctly', () => {
    expect(() => new Movie({ ...validMovieData, title: '' }))
      .toThrow(AppError);
    
    expect(() => new Movie({ ...validMovieData, title: null }))
      .toThrow(AppError);
    
    expect(() => new Movie({ ...validMovieData, title: '   ' }))
      .toThrow(AppError);
  });

  it('should validate producers correctly', () => {
    expect(() => new Movie({ ...validMovieData, producers: '' }))
      .toThrow(AppError);
    
    expect(() => new Movie({ ...validMovieData, producers: null }))
      .toThrow(AppError);
  });

  it('should parse producer names correctly', () => {
    const movie = new Movie(validMovieData);
    const names = movie.getProducerNames();

    expect(names).toEqual(['Producer A', 'Producer B']);
  });

  it('should handle winner flag correctly', () => {
    const winnerMovie = new Movie({ ...validMovieData, winner: true });
    const nonWinnerMovie = new Movie({ ...validMovieData, winner: false });

    expect(winnerMovie.isWinner()).toBe(true);
    expect(nonWinnerMovie.isWinner()).toBe(false);
  });

  it('should convert to JSON correctly', () => {
    const movie = new Movie(validMovieData);
    const json = movie.toJSON();

    expect(json).toEqual({
      year: 2020,
      title: 'Test Movie',
      studios: 'Test Studios',
      producers: 'Producer A, Producer B',
      winner: true
    });
  });

  it('should handle missing studios gracefully', () => {
    const movieWithoutStudios = new Movie({
      ...validMovieData,
      studios: null
    });

    expect(movieWithoutStudios.studios).toBe('');
  });

  it('should trim whitespace from strings', () => {
    const movieWithWhitespace = new Movie({
      ...validMovieData,
      title: '  Test Movie  ',
      producers: '  Producer A  '
    });

    expect(movieWithWhitespace.title).toBe('Test Movie');
    expect(movieWithWhitespace.producers).toBe('Producer A');
  });
});