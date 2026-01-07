const { Router } = require('express');
const ProducerController = require('./ProducerController');

const routes = Router();
const producerController = new ProducerController();

routes.get('/producers/intervals', (req, res, next) => 
  producerController.getAwardIntervals(req, res, next)
);

routes.get('/producers/intervals/metrics', (req, res, next) => 
  producerController.getAwardIntervalsWithMetrics(req, res, next)
);

routes.get('/health', (req, res, next) => 
  producerController.healthCheck(req, res, next)
);

routes.get('/cache/stats', (req, res, next) => 
  producerController.getCacheStats(req, res, next)
);

routes.delete('/cache', (req, res, next) => 
  producerController.clearCache(req, res, next)
);

routes.get('/', (req, res) => {
  res.status(200).json({
    message: 'Golden Raspberry Awards API - Performance Edition',
    version: '1.1.0',
    documentation: '/api-docs',
    endpoints: {
      intervals: '/api/producers/intervals',
      intervalsWithMetrics: '/api/producers/intervals/metrics',
      health: '/api/health',
      cacheStats: '/api/cache/stats',
      clearCache: 'DELETE /api/cache'
    },
    features: [
      'Rate Limiting',
      'Response Compression',
      'In-Memory Caching',
      'Performance Metrics',
      'Health Monitoring'
    ]
  });
});

module.exports = routes;