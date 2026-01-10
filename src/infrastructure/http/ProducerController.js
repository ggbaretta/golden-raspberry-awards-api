const CalculateIntervals = require('../../use-cases/CalculateIntervals');
const movieRepository = require('../db/MovieRepository');
const AppError = require('../../core/errors/AppError');
const logger = require('../utils/logger');
const cacheManager = require('../cache/CacheManager');

class ProducerController {
  async getAwardIntervals(req, res, next) {
    const start = Date.now();
    
    try {
      logger.info('Processing award intervals request', {
        path: req.path,
        method: req.method,
        userAgent: req.get('User-Agent'),
        cacheEnabled: req.query.cache !== 'false'
      });

      const calculateIntervals = new CalculateIntervals(movieRepository);
      
      const useCache = req.query.cache !== 'false';
      const result = useCache 
        ? await calculateIntervals.execute()
        : await calculateIntervals.executeWithoutCache();
      
      if (!result || (!result.min && !result.max)) {
        throw new AppError('No interval data found', 404);
      }

      if (!Array.isArray(result.min) || !Array.isArray(result.max)) {
        throw new AppError('Invalid data structure', 500);
      }

      const duration = Date.now() - start;
      
      res.set({
        'X-Response-Time': `${duration}ms`,
        'X-Cache-Status': useCache ? 'enabled' : 'disabled'
      });

      logger.info(`Intervals query processed successfully in ${duration}ms`, {
        path: req.path,
        method: req.method,
        minIntervals: result.min.length,
        maxIntervals: result.max.length,
        duration,
        cacheUsed: useCache
      });

      return res.status(200).json(result);
    } catch (error) {
      const duration = Date.now() - start;
      
      logger.error(`Intervals query failed after ${duration}ms: ${error.message}`, {
        path: req.path,
        method: req.method,
        duration,
        stack: error.stack
      });
      
      next(error);
    }
  }

  async getAwardIntervalsWithMetrics(req, res, next) {
    try {
      const calculateIntervals = new CalculateIntervals(movieRepository);
      const { result, metrics } = await calculateIntervals.executeWithMetrics();
      
      res.set({
        'X-Response-Time': `${metrics.duration}ms`,
        'X-Memory-Delta': `${Math.round(metrics.memoryDelta.heapUsed / 1024)}KB`,
        'X-Result-Size': `${Math.round(metrics.resultSize / 1024)}KB`
      });

      return res.status(200).json({
        data: result,
        performance: {
          duration: metrics.duration,
          memoryUsage: metrics.memoryDelta,
          resultSize: metrics.resultSize,
          timestamp: metrics.timestamp
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async healthCheck(req, res, next) {
    try {
      const movieCount = await movieRepository.count();
      const cacheHealth = await cacheManager.healthCheck();
      
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        moviesLoaded: movieCount,
        cache: cacheHealth,
        service: 'Golden Raspberry Awards API'
      });
    } catch (error) {
      logger.error(`Health check failed: ${error.message}`);
      next(new AppError('Service unavailable', 503));
    }
  }

  async getCacheStats(req, res, next) {
    try {
      const stats = cacheManager.getGlobalStats();
      
      res.status(200).json({
        cache: stats,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error(`Error getting cache statistics: ${error.message}`);
      next(error);
    }
  }

  async clearCache(req, res, next) {
    try {
      const pattern = req.query.pattern || 'intervals';
      await cacheManager.invalidatePattern(pattern);
      
      logger.info(`Cache cleared for pattern: ${pattern}`, {
        requestedBy: req.ip,
        userAgent: req.get('User-Agent')
      });
      
      res.status(200).json({
        message: `Cache cleared for pattern: ${pattern}`,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error(`Error clearing cache: ${error.message}`);
      next(error);
    }
  }
}

module.exports = ProducerController;