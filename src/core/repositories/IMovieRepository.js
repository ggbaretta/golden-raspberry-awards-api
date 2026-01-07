class IMovieRepository {
  /**
   * @param {Movie} movie 
   * @returns {Promise<number>}
   */
  async save(movie) {
    throw new Error('Method save() must be implemented');
  }

  /**
   * @returns {Promise<Array>} Lista de filmes vencedores
   */
  async findAllWinners() {
    throw new Error('Method findAllWinners() must be implemented');
  }

  /**
   * @param {number} id 
   * @returns {Promise<Movie|null>} 
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented');
  }

  /**
   * @param {number} year 
   * @returns {Promise<Array>} 
   */
  async findByYear(year) {
    throw new Error('Method findByYear() must be implemented');
  }
}

module.exports = IMovieRepository;