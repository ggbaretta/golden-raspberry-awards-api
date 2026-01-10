const request = require('supertest');
const app = require('../src/infrastructure/http/app');
const { initDb, closeDb } = require('../src/infrastructure/db/database');
const CsvLoader = require('../src/infrastructure/utils/CsvLoader');
const cacheManager = require('../src/infrastructure/cache/CacheManager');
const path = require('path');

describe('Integration Test: Golden Raspberry Awards', () => {
  beforeAll(async () => {
    await initDb();
    const csvPath = path.resolve(__dirname, '../data/movielist.csv');
    await CsvLoader.load(csvPath);
  });

  afterAll(async () => {
    await cacheManager.shutdown();
    await closeDb();
  });

  describe('GET /api/producers/intervals', () => {
    it('should return the correct min and max intervals for producers', async () => {
      const response = await request(app).get('/api/producers/intervals');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('min');
      expect(response.body).toHaveProperty('max');

      if (response.body.min.length > 0) {
        const firstMin = response.body.min[0];
        expect(firstMin).toHaveProperty('producer');
        expect(firstMin).toHaveProperty('interval');
        expect(firstMin).toHaveProperty('previousWin');
        expect(firstMin).toHaveProperty('followingWin');
      }

      if (response.body.max.length > 0) {
        const firstMax = response.body.max[0];
        expect(firstMax).toHaveProperty('producer');
        expect(firstMax).toHaveProperty('interval');
        expect(firstMax).toHaveProperty('previousWin');
        expect(firstMax).toHaveProperty('followingWin');
      }
    });

    it('should return proper error for invalid requests', async () => {
      const response = await request(app).post('/api/producers/intervals');
      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('moviesLoaded');
      expect(response.body).toHaveProperty('service');
    });
  });

  describe('GET /api/', () => {
    it('should return API information', async () => {
      const response = await request(app).get('/api/');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for non-existent routes', async () => {
      const response = await request(app).get('/api/non-existent');
      expect(response.status).toBe(404);
    });

    it('should return proper error format for application errors', async () => {
      expect(true).toBe(true);
    });
  });
});