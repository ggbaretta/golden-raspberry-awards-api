const CacheService = require('../src/infrastructure/cache/CacheService');
const MemoryCache = require('../src/infrastructure/cache/MemoryCache');
const { TokenBucketRateLimiter } = require('../src/infrastructure/middleware/rateLimiter');
const cacheManager = require('../src/infrastructure/cache/CacheManager');

describe('Performance Features Unit Tests', () => {
  
  describe('MemoryCache', () => {
    let cache;

    beforeEach(() => {
      cache = new MemoryCache();
    });

    afterEach(() => {
      cache.destroy();
    });

    it('should store and retrieve values correctly', async () => {
      await cache.set('test-key', 'test-value', 1);
      const value = await cache.get('test-key');
      expect(value).toBe('test-value');
    });

    it('should handle TTL expiration', async () => {
      await cache.set('expire-key', 'expire-value', 0.1); // 100ms
      
      // Imediatamente deve estar disponível
      let value = await cache.get('expire-key');
      expect(value).toBe('expire-value');
      
      // Após expirar deve retornar null
      await new Promise(resolve => setTimeout(resolve, 150));
      value = await cache.get('expire-key');
      expect(value).toBeNull();
    });

    it('should delete values correctly', async () => {
      await cache.set('delete-key', 'delete-value');
      await cache.delete('delete-key');
      
      const value = await cache.get('delete-key');
      expect(value).toBeNull();
    });

    it('should clear all values', async () => {
      await cache.set('key1', 'value1');
      await cache.set('key2', 'value2');
      
      await cache.clear();
      
      expect(await cache.get('key1')).toBeNull();
      expect(await cache.get('key2')).toBeNull();
      expect(cache.size()).toBe(0);
    });

    it('should provide cache info', () => {
      const info = cache.getInfo();
      
      expect(info).toHaveProperty('totalKeys');
      expect(info).toHaveProperty('activeTimers');
      expect(info).toHaveProperty('memoryUsage');
    });
  });

  describe('CacheService', () => {
    let cacheService;
    let mockImplementation;

    beforeEach(() => {
      mockImplementation = {
        get: jest.fn(),
        set: jest.fn(),
        delete: jest.fn(),
        clear: jest.fn()
      };
      cacheService = new CacheService(mockImplementation);
    });

    it('should track cache hits and misses', async () => {
      mockImplementation.get.mockResolvedValueOnce('cached-value');
      mockImplementation.get.mockResolvedValueOnce(null);

      await cacheService.get('hit-key');
      await cacheService.get('miss-key');

      const stats = cacheService.getStats();
      expect(stats.hits).toBe(1);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBe('50.00');
    });

    it('should generate standardized cache keys', () => {
      const key = CacheService.generateKey('intervals', 'producer', '2020');
      expect(key).toBe('intervals:producer:2020');
    });

    it('should handle getOrSet pattern', async () => {
      mockImplementation.get.mockResolvedValueOnce(null);
      mockImplementation.set.mockResolvedValueOnce(true);

      const fallbackFn = jest.fn().mockResolvedValue('computed-value');
      
      const result = await cacheService.getOrSet('test-key', fallbackFn, 300);
      
      expect(result).toBe('computed-value');
      expect(fallbackFn).toHaveBeenCalledTimes(1);
      expect(mockImplementation.set).toHaveBeenCalledWith('test-key', 'computed-value', 300);
    });
  });

  describe('TokenBucketRateLimiter', () => {
    let rateLimiter;

    beforeEach(() => {
      rateLimiter = new TokenBucketRateLimiter({
        maxTokens: 5,
        refillRate: 1,
        windowMs: 1000
      });
    });

    afterEach(() => {
      rateLimiter.destroy();
    });

    it('should allow requests within limit', () => {
      const mockReq = { ip: '127.0.0.1', get: () => null };
      const mockRes = { set: jest.fn(), status: jest.fn(), json: jest.fn() };
      const mockNext = jest.fn();

      const middleware = rateLimiter.middleware();
      
      // Primeira requisição deve passar
      middleware(mockReq, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should block requests when limit exceeded', () => {
      const mockReq = { ip: '127.0.0.1', get: () => null };
      const mockRes = { 
        set: jest.fn(), 
        status: jest.fn().mockReturnThis(), 
        json: jest.fn() 
      };
      const mockNext = jest.fn();

      const middleware = rateLimiter.middleware();
      
      // Esgotar todos os tokens
      for (let i = 0; i < 6; i++) {
        middleware(mockReq, mockRes, mockNext);
      }
      
      // A 6ª requisição deve ser bloqueada
      expect(mockRes.status).toHaveBeenCalledWith(429);
    });

    it('should provide rate limiter stats', () => {
      const stats = rateLimiter.getStats();
      
      expect(stats).toHaveProperty('totalBuckets');
      expect(stats).toHaveProperty('totalRequests');
      expect(stats).toHaveProperty('totalBlocked');
      expect(stats).toHaveProperty('topIPs');
    });
  });

  describe('CacheManager', () => {
    it('should provide global cache statistics', () => {
      const stats = cacheManager.getGlobalStats();
      
      expect(stats).toHaveProperty('caches');
      expect(stats).toHaveProperty('totals');
      expect(stats.totals).toHaveProperty('hits');
      expect(stats.totals).toHaveProperty('misses');
      expect(stats.totals).toHaveProperty('hitRate');
    });

    it('should perform health check', async () => {
      const health = await cacheManager.healthCheck();
      
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('caches');
      expect(health).toHaveProperty('timestamp');
    });
  });
});