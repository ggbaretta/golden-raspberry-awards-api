const CalculateIntervals = require('../../use-cases/CalculateIntervals');
const movieRepository = require('../db/MovieRepository');
const AppError = require('../../core/errors/AppError');
const logger = require('../utils/logger');
const cacheManager = require('../cache/CacheManager');

class ProducerController {
  async getAwardIntervals(req, res, next) {
    const start = Date.now();
    
    try {
      logger.info('Processando requisição de intervalos de prêmios', {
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
        throw new AppError('Nenhum dado de intervalo encontrado', 404);
      }

      if (!Array.isArray(result.min) || !Array.isArray(result.max)) {
        throw new AppError('Estrutura de dados inválida', 500);
      }

      const duration = Date.now() - start;
      
      res.set({
        'X-Response-Time': `${duration}ms`,
        'X-Cache-Status': useCache ? 'enabled' : 'disabled'
      });

      logger.info(`Query de intervalos processada com sucesso em ${duration}ms`, {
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
      
      logger.error(`Falha na query de intervalos após ${duration}ms: ${error.message}`, {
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
      logger.error(`Health check falhou: ${error.message}`);
      next(new AppError('Serviço indisponível', 503));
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
      logger.error(`Erro ao obter estatísticas de cache: ${error.message}`);
      next(error);
    }
  }

  async clearCache(req, res, next) {
    try {
      const pattern = req.query.pattern || 'intervals';
      await cacheManager.invalidatePattern(pattern);
      
      logger.info(`Cache limpo para padrão: ${pattern}`, {
        requestedBy: req.ip,
        userAgent: req.get('User-Agent')
      });
      
      res.status(200).json({
        message: `Cache limpo para padrão: ${pattern}`,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error(`Erro ao limpar cache: ${error.message}`);
      next(error);
    }
  }
}

module.exports = ProducerController;