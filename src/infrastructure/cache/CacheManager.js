const CacheService = require('./CacheService');
const MemoryCache = require('./MemoryCache');
const logger = require('../utils/logger');
const config = require('../../config');

/**
 * Gerenciador central de cache da aplicação
 * Implementa padrão Singleton e Factory
 */
class CacheManager {
  constructor() {
    if (CacheManager.instance) {
      return CacheManager.instance;
    }

    this.caches = new Map();
    this.defaultTTL = config.cache?.defaultTTL || 300; 
    
    this.initializeDefaultCache();
    
    CacheManager.instance = this;
  }

  initializeDefaultCache() {
    const memoryCache = new MemoryCache();
    const cacheService = new CacheService(memoryCache);
    
    this.caches.set('default', cacheService);
    this.caches.set('intervals', cacheService); 
    
    logger.info('Cache Manager inicializado com MemoryCache');
  }

  getCache(name = 'default') {
    return this.caches.get(name);
  }

  async cacheIntervals(key, calculateFn, ttl = 600) { // 10 minutos para intervalos
    const cache = this.getCache('intervals');
    const cacheKey = CacheService.generateKey('intervals', key);
    
    return cache.getOrSet(cacheKey, calculateFn, ttl);
  }

  async cacheMovieQuery(queryHash, queryFn, ttl = 300) {
    const cache = this.getCache('default');
    const cacheKey = CacheService.generateKey('movies', queryHash);
    
    return cache.getOrSet(cacheKey, queryFn, ttl);
  }

  async invalidatePattern(pattern) {
    const promises = [];
    
    for (const [name, cache] of this.caches.entries()) {
      if (cache.implementation.keys) {
        const keys = cache.implementation.keys();
        const matchingKeys = keys.filter(key => key.includes(pattern));
        
        for (const key of matchingKeys) {
          promises.push(cache.delete(key));
        }
      }
    }

    await Promise.all(promises);
    logger.info(`Cache invalidado para padrão: ${pattern}`);
  }

  getGlobalStats() {
    const globalStats = {
      caches: {},
      totals: {
        hits: 0,
        misses: 0,
        sets: 0,
        deletes: 0,
        hitRate: 0
      }
    };

    for (const [name, cache] of this.caches.entries()) {
      const stats = cache.getStats();
      globalStats.caches[name] = stats;
      
      globalStats.totals.hits += stats.hits;
      globalStats.totals.misses += stats.misses;
      globalStats.totals.sets += stats.sets;
      globalStats.totals.deletes += stats.deletes;
    }

    const totalRequests = globalStats.totals.hits + globalStats.totals.misses;
    globalStats.totals.hitRate = totalRequests > 0 
      ? (globalStats.totals.hits / totalRequests * 100).toFixed(2)
      : 0;

    return globalStats;
  }

  async warmup(movieRepository) {
    try {
      logger.info('Iniciando aquecimento do cache...');
      
      const cache = this.getCache('intervals');
      
      const cacheKey = CacheService.generateKey('intervals', 'all');
      
      const cached = await cache.get(cacheKey);
      if (!cached) {
        logger.info('Carregamento de cache de intervalos...');
      }
      
      logger.info('Carregamento do cache concluído');
    } catch (error) {
      logger.error(`Erro no carregamento do cache: ${error.message}`);
    }
  }

  async shutdown() {
    logger.info('Iniciando shutdown do Cache Manager...');
    
    for (const [name, cache] of this.caches.entries()) {
      if (cache.implementation.destroy) {
        cache.implementation.destroy();
      }
      logger.debug(`Cache ${name} finalizado`);
    }
    
    this.caches.clear();
    logger.info('Cache Manager finalizado');
  }

  async healthCheck() {
    const health = {
      status: 'healthy',
      caches: {},
      timestamp: new Date().toISOString()
    };

    for (const [name, cache] of this.caches.entries()) {
      try {
        const testKey = `health_check_${Date.now()}`;
        await cache.set(testKey, 'test', 1);
        const value = await cache.get(testKey);
        await cache.delete(testKey);
        
        health.caches[name] = {
          status: value === 'test' ? 'healthy' : 'degraded',
          stats: cache.getStats()
        };
      } catch (error) {
        health.caches[name] = {
          status: 'unhealthy',
          error: error.message
        };
        health.status = 'degraded';
      }
    }

    return health;
  }
}

const cacheManager = new CacheManager();

module.exports = cacheManager;