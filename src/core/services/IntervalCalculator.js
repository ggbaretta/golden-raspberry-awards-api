/**
 * Serviço responsável por calcular intervalos entre prêmios
 */
class IntervalCalculator {
  /**
   * @param {Object} producerAwards - Objeto com produtores e seus anos de vitória
   * @returns {Object} Objeto com intervalos min e max
   */
  static calculateIntervals(producerAwards) {
    const allIntervals = [];

    for (const producer in producerAwards) {
      const years = producerAwards[producer].sort((a, b) => a - b);
      
      if (years.length < 2) continue;

      for (let i = 1; i < years.length; i++) {
        const interval = years[i] - years[i - 1];
        
        allIntervals.push({
          producer: producer,
          interval: interval,
          previousWin: years[i - 1],
          followingWin: years[i]
        });
      }
    }

    if (allIntervals.length === 0) {
      return { min: [], max: [] };
    }

    const minIntervalValue = Math.min(...allIntervals.map(i => i.interval));
    const maxIntervalValue = Math.max(...allIntervals.map(i => i.interval));

    return {
      min: allIntervals.filter(i => i.interval === minIntervalValue),
      max: allIntervals.filter(i => i.interval === maxIntervalValue)
    };
  }

  /**
   * @param {Array} winners - Lista de filmes vencedores
   * @param {Function} producerParser - Função para extrair nomes de produtores
   * @returns {Object} Objeto com produtores e seus anos
   */
  static groupAwardsByProducer(winners, producerParser) {
    const producerAwards = {};

    winners.forEach(movie => {
      const producerNames = producerParser(movie.producers);
      
      producerNames.forEach(name => {
        if (!producerAwards[name]) {
          producerAwards[name] = [];
        }
        producerAwards[name].push(movie.year);
      });
    });

    return producerAwards;
  }

  /**
   * @param {Array} winners - Lista de vencedores
   * @returns {boolean} True se válido
   */
  static validateWinnersData(winners) {
    if (!Array.isArray(winners)) {
      return false;
    }

    return winners.every(winner => 
      winner && 
      typeof winner.year === 'number' && 
      typeof winner.producers === 'string'
    );
  }
}

module.exports = IntervalCalculator;