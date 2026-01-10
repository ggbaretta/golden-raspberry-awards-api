const logger = require('../utils/logger');

class CacheService {
  constructor(implementation) {
    this.implementation = implementation;
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0
    };
  }

  async get(key) {
    try {
      const value = await this.implementation.get(key);
      
      if (value !== null && value !== undefined) {
        this.stats.hits++;
        logger.debug(`Cache HIT for key: ${key}`, { 
          key, 
          hitRate: this.getHitRate() 
        });
        return value;
      } else {
        this.stats.misses++;
        logger.debug(`Cache MISS for key: ${key}`, { 
          key, 
          hitRate: this.getHitRate() 
        });
        return null;
      }
    } catch (error) {
      logger.error(`Error in cache GET: ${error.message}`, { key });
      this.stats.misses++;
      return null;
    }
  }

  async set(key, value, ttl = 300) {
    try {
      await this.implementation.set(key, value, ttl);
      this.stats.sets++;
      
      logger.debug(`Cache SET for key: ${key}`, { 
        key, 
        ttl,
        valueType: typeof value 
      });
      
      return true;
    } catch (error) {
      logger.error(`Error in cache SET: ${error.message}`, { key, ttl });
      return false;
    }
  }

  async delete(key) {
    try {
      await this.implementation.delete(key);
      this.stats.deletes++;
      
      logger.debug(`Cache DELETE for key: ${key}`, { key });
      return true;
    } catch (error) {
      logger.error(`Error in cache DELETE: ${error.message}`, { key });
      return false;
    }
  }

  async clear() {
    try {
      await this.implementation.clear();
      logger.info('Cache completely cleared');
      return true;
    } catch (error) {
      logger.error(`Error clearing cache: ${error.message}`);
      return false;
    }
  }

  getStats() {
    return {
      ...this.stats,
      hitRate: this.getHitRate(),
      totalRequests: this.stats.hits + this.stats.misses
    };
  }

  getHitRate() {
    const total = this.stats.hits + this.stats.misses;
    return total > 0 ? (this.stats.hits / total * 100).toFixed(2) : 0;
  }

  static generateKey(prefix, ...parts) {
    return `${prefix}:${parts.join(':')}`;
  }

  async getOrSet(key, fallbackFn, ttl = 300) {
    let cached = await this.get(key);
    
    if (cached !== null) {
      return cached;
    }

    const startTime = Date.now();
    const value = await fallbackFn();
    const duration = Date.now() - startTime;
    
    logger.debug(`Fallback executed for key: ${key}`, { 
      key, 
      duration,
      ttl 
    });

    await this.set(key, value, ttl);
    return value;
  }
}

module.exports = CacheService;