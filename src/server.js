const app = require('./infrastructure/http/app');
const { initDb } = require('./infrastructure/db/database');
const CsvLoader = require('./infrastructure/utils/CsvLoader');
const cacheManager = require('./infrastructure/cache/CacheManager');
const movieRepository = require('./infrastructure/db/MovieRepository');
const config = require('./config');
const logger = require('./infrastructure/utils/logger');
const path = require('path');

async function bootstrap() {
  try {
    logger.info('🚀 Iniciando Golden Raspberry Awards API - Performance Edition...', {
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
      cacheEnabled: config.cache.enabled,
      rateLimitEnabled: config.rateLimit.enabled
    });
    
    await initDb();
    logger.info('✅ Banco de dados em memória inicializado com sucesso');

    const csvPath = path.resolve(__dirname, '../data/movielist.csv');
    const loadResult = await CsvLoader.load(csvPath);
    
    logger.info('✅ Dados do CSV carregados com sucesso', {
      processed: loadResult.processed,
      errors: loadResult.errors,
      duration: loadResult.duration
    });

    if (config.cache.enabled) {
      await cacheManager.warmup(movieRepository);
      logger.info('✅ Cache aquecido e pronto');
    }

    const server = app.listen(config.port, () => {
      logger.info(`🎯 Servidor rodando na porta ${config.port}`, {
        port: config.port,
        environment: process.env.NODE_ENV || 'development',
        docs: `http://localhost:${config.port}/api-docs`,
        api: `http://localhost:${config.port}/api`,
        features: {
          cache: config.cache.enabled,
          rateLimit: config.rateLimit.enabled,
          compression: config.performance.compressionEnabled
        }
      });
    });

    const gracefulShutdown = async (signal) => {
      logger.info(`📡 Recebido ${signal}, iniciando shutdown graceful...`);
      
      server.close(async () => {
        logger.info('🔌 Servidor HTTP fechado');
        
        await cacheManager.shutdown();
        
        logger.info('✅ Shutdown concluído com sucesso');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('⚠️ Forçando encerramento após timeout');
        process.exit(1);
      }, 15000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    if (process.env.NODE_ENV !== 'production') {
      setInterval(() => {
        const memUsage = process.memoryUsage();
        const cacheStats = cacheManager.getGlobalStats();
        
        logger.debug('📊 Estatísticas do sistema', {
          memory: {
            rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
            heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
            heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`
          },
          cache: {
            hitRate: `${cacheStats.totals.hitRate}%`,
            totalRequests: cacheStats.totals.hits + cacheStats.totals.misses
          }
        });
      }, 60000); // A cada 1 minuto
    }

  } catch (error) {
    logger.error('💥 Falha crítica na inicialização da aplicação', {
      error: error.message,
      stack: error.stack
    });
    
    process.exit(1);
  }
}

process.on('uncaughtException', (error) => {
  logger.error('💥 Exceção não capturada', {
    error: error.message,
    stack: error.stack
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Promise rejeitada não tratada', {
    reason: reason,
    promise: promise
  });
  process.exit(1);
});

bootstrap();