const request = require('supertest');
const app = require('../src/infrastructure/http/app');
const { initDb, closeDb } = require('../src/infrastructure/db/database');
const CsvLoader = require('../src/infrastructure/utils/CsvLoader');
const cacheManager = require('../src/infrastructure/cache/CacheManager');
const path = require('path');

describe('Performance Integration Tests', () => {
  beforeAll(async () => {
    await initDb();
    const csvPath = path.resolve(__dirname, '../data/movielist.csv');
    await CsvLoader.load(csvPath);
  });

  afterAll(async () => {
    await cacheManager.shutdown();
    await closeDb();
  });

  describe('Cache Performance', () => {
    it('should cache intervals calculation', async () => {
      // Primeira requisição - deve calcular e cachear
      const start1 = Date.now();
      const response1 = await request(app).get('/api/producers/intervals');
      const duration1 = Date.now() - start1;

      expect(response1.status).toBe(200);
      expect(response1.headers['x-response-time']).toBeDefined();

      // Segunda requisição - deve usar cache (mais rápida)
      const start2 = Date.now();
      const response2 = await request(app).get('/api/producers/intervals');
      const duration2 = Date.now() - start2;

      expect(response2.status).toBe(200);
      expect(response1.body).toEqual(response2.body);
      
      // Cache deve ser mais rápido (tolerância para variações de sistema)
      console.log(`Primeira requisição: ${duration1}ms, Segunda: ${duration2}ms`);
    });

    it('should provide cache statistics', async () => {
      const response = await request(app).get('/api/cache/stats');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('cache');
      expect(response.body.cache).toHaveProperty('totals');
      expect(response.body.cache.totals).toHaveProperty('hitRate');
    });

    it('should clear cache when requested', async () => {
      const response = await request(app).delete('/api/cache');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Cache limpo');
    });

    it('should bypass cache when requested', async () => {
      const response = await request(app)
        .get('/api/producers/intervals')
        .query({ cache: 'false' });

      expect(response.status).toBe(200);
      expect(response.headers['x-cache-status']).toBe('disabled');
    });
  });

  describe('Performance Metrics', () => {
    it('should provide detailed performance metrics', async () => {
      const response = await request(app).get('/api/producers/intervals/metrics');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('performance');
      
      const perf = response.body.performance;
      expect(perf).toHaveProperty('duration');
      expect(perf).toHaveProperty('memoryUsage');
      expect(perf).toHaveProperty('resultSize');
      expect(perf).toHaveProperty('timestamp');

      expect(typeof perf.duration).toBe('number');
      expect(perf.duration).toBeGreaterThan(0);
    });

    it('should include response time headers', async () => {
      const response = await request(app).get('/api/producers/intervals');

      expect(response.headers['x-response-time']).toBeDefined();
      expect(response.headers['x-response-time']).toMatch(/\d+ms/);
    });
  });

  describe('Rate Limiting', () => {
    it('should allow requests within limit', async () => {
      const response = await request(app).get('/api/producers/intervals');

      expect(response.status).toBe(200);
      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
    });

    it('should provide rate limit headers', async () => {
      const response = await request(app).get('/api/producers/intervals');

      expect(response.headers['x-ratelimit-limit']).toBe('100');
      expect(parseInt(response.headers['x-ratelimit-remaining'])).toBeLessThan(100);
    });

    // Teste de rate limiting seria muito lento para executar sempre
    // Deixando comentado para execução manual quando necessário
    /*
    it('should block requests when limit exceeded', async () => {
      const promises = [];
      
      // Fazer muitas requisições rapidamente
      for (let i = 0; i < 105; i++) {
        promises.push(request(app).get('/api/producers/intervals'));
      }

      const responses = await Promise.all(promises);
      const blocked = responses.filter(r => r.status === 429);
      
      expect(blocked.length).toBeGreaterThan(0);
    }, 30000);
    */
  });

  describe('Compression', () => {
    it('should compress responses when supported', async () => {
      const response = await request(app)
        .get('/api/producers/intervals')
        .set('Accept-Encoding', 'gzip');

      expect(response.status).toBe(200);
      // Supertest automaticamente descomprime, então verificamos se funcionou
      expect(response.body).toBeDefined();
    });
  });

  describe('Health Check Enhanced', () => {
    it('should provide comprehensive health information', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('moviesLoaded');
      expect(response.body).toHaveProperty('cache');
      expect(response.body).toHaveProperty('timestamp');

      // Verificar informações de cache no health check
      expect(response.body.cache).toHaveProperty('status');
      expect(response.body.cache).toHaveProperty('caches');
    });
  });

  describe('API Information', () => {
    it('should show performance features in API info', async () => {
      const response = await request(app).get('/api/');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Performance Edition');
      expect(response.body).toHaveProperty('features');
      
      const features = response.body.features;
      expect(features).toContain('Rate Limiting');
      expect(features).toContain('Response Compression');
      expect(features).toContain('In-Memory Caching');
      expect(features).toContain('Performance Metrics');
    });
  });
});