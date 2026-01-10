/**
 * Service responsible for calculating intervals between awards
 */
class IntervalCalculator {
  /**
   * @param {Object} producerAwards - Object with producers and their award years
   * @returns {Object} Object with min and max intervals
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
   * @param {Array} winners - List of winning movies
   * @param {Function} producerParser - Function to extract producer names
   * @returns {Object} Object with producers and their years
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
   * @param {Array} winners - List of winners
   * @returns {boolean} True if valid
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