const ProducerParser = require('../core/services/ProducerParser');
const IntervalCalculator = require('../core/services/IntervalCalculator');
const AppError = require('../core/errors/AppError');
const logger = require('../infrastructure/utils/logger');
const cacheManager = require('../infrastructure/cache/CacheManager');
const config = require('../config');

class CalculateIntervals {
  constructor(movieRepository) {
    if (!movieRepository) {
      throw new AppError('MovieRepository is required', 400);
    }
    this.movieRepository = movieRepository;
  }

  async execute() {
    try {
      logger.info('Starting award intervals calculation');
      
      if (config.cache.enabled) {
        return await this.executeWithCache();
      }
      
      return await this.executeWithoutCache();
    } catch (error) {
      logger.error(`Error calculating intervals: ${error.message}`);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError('Internal error calculating intervals', 500);
    }
  }

  async executeWithCache() {
    const cacheKey = 'all_producers_intervals';
    
    return await cacheManager.cacheIntervals(
      cacheKey,
      () => this.executeWithoutCache(),
      config.cache.intervalsTTL
    );
  }

  async executeWithoutCache() {
    const start = Date.now();
    
    const winners = await this.movieRepository.findAllWinners();
    
    if (!IntervalCalculator.validateWinnersData(winners)) {
      throw new AppError('Invalid winners data', 400);
    }

    if (winners.length === 0) {
      logger.warn('No winning movies found');
      return { min: [], max: [] };
    }

    const producerAwards = IntervalCalculator.groupAwardsByProducer(
      winners, 
      (producersString) => ProducerParser.parseProducers(producersString)
    );

    const result = IntervalCalculator.calculateIntervals(producerAwards);
    
    const duration = Date.now() - start;
    logger.info(`Calculation completed: ${result.min.length} min intervals, ${result.max.length} max intervals`, {
      duration,
      winnersCount: winners.length,
      producersCount: Object.keys(producerAwards).length
    });
    
    return result;
  }

  async executeWithMetrics() {
    const startTime = Date.now();
    const startMemory = process.memoryUsage();
    
    try {
      const result = await this.execute();
      
      const endTime = Date.now();
      const endMemory = process.memoryUsage();
      
      const metrics = {
        duration: endTime - startTime,
        memoryDelta: {
          rss: endMemory.rss - startMemory.rss,
          heapUsed: endMemory.heapUsed - startMemory.heapUsed,
          heapTotal: endMemory.heapTotal - startMemory.heapTotal
        },
        resultSize: JSON.stringify(result).length,
        timestamp: new Date().toISOString()
      };
      
      logger.info('Performance metrics for calculation', metrics);
      
      return {
        result,
        metrics
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error(`Calculation failed after ${duration}ms: ${error.message}`);
      throw error;
    }
  }

  async invalidateCache() {
    if (config.cache.enabled) {
      await cacheManager.invalidatePattern('intervals');
      logger.info('Intervals cache invalidated');
    }
  }
}

module.exports = CalculateIntervals;