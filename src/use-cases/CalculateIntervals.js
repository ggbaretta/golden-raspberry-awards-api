const ProducerParser = require('../core/services/ProducerParser');
const IntervalCalculator = require('../core/services/IntervalCalculator');
const AppError = require('../core/errors/AppError');
const logger = require('../infrastructure/utils/logger');
const cacheManager = require('../infrastructure/cache/CacheManager');
const config = require('../config');

class CalculateIntervals {
  constructor(movieRepository) {
    if (!movieRepository) {
      throw new AppError('MovieRepository é obrigatório', 400);
    }
    this.movieRepository = movieRepository;
  }

  async execute() {
    try {
      logger.info('Iniciando cálculo de intervalos de prêmios');
      
      if (config.cache.enabled) {
        return await this.executeWithCache();
      }
      
      return await this.executeWithoutCache();
    } catch (error) {
      logger.error(`Erro no cálculo de intervalos: ${error.message}`);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError('Erro interno no cálculo de intervalos', 500);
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
      throw new AppError('Dados de vencedores inválidos', 400);
    }

    if (winners.length === 0) {
      logger.warn('Nenhum filme vencedor encontrado');
      return { min: [], max: [] };
    }

    const producerAwards = IntervalCalculator.groupAwardsByProducer(
      winners, 
      (producersString) => ProducerParser.parseProducers(producersString)
    );

    const result = IntervalCalculator.calculateIntervals(producerAwards);
    
    const duration = Date.now() - start;
    logger.info(`Cálculo concluído: ${result.min.length} intervalos mínimos, ${result.max.length} intervalos máximos`, {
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
      
      logger.info('Métricas de performance do cálculo', metrics);
      
      return {
        result,
        metrics
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      logger.error(`Cálculo falhou após ${duration}ms: ${error.message}`);
      throw error;
    }
  }

  async invalidateCache() {
    if (config.cache.enabled) {
      await cacheManager.invalidatePattern('intervals');
      logger.info('Cache de intervalos invalidado');
    }
  }
}

module.exports = CalculateIntervals;