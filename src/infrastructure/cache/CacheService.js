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
        return value;
      } else {
        this.stats.misses++;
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

    const value = await fallbackFn();
    await this.set(key, value, ttl);
    return value;
  }
}

module.exports = CacheService;