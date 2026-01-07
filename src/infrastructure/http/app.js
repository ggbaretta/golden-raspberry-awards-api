    const express = require('express');
    const compression = require('compression');
    const swaggerUi = require('swagger-ui-express');
    const swaggerDocument = require('./swagger.json');
    const routes = require('./routes');
    const errorMiddleware = require('./errorMiddleware');
    const { createRateLimiter } = require('../middleware/rateLimiter');
    const config = require('../../config');
    const logger = require('../utils/logger');

    const app = express();

    if (config.performance.compressionEnabled) {
      app.use(compression({
        level: config.performance.compressionLevel,
        threshold: 1024, 
        filter: (req, res) => {
          if (req.headers['x-no-compression']) {
            return false;
          }
          return compression.filter(req, res);
        }
      }));
      
      logger.info('Compressão habilitada', { 
        level: config.performance.compressionLevel 
      });
    }

    if (config.rateLimit.enabled) {
      const rateLimiter = createRateLimiter('default', {
        maxTokens: config.rateLimit.maxTokens,
        refillRate: config.rateLimit.refillRate,
        windowMs: config.rateLimit.windowMs
      });
      
      app.use('/api', rateLimiter.middleware());
      
      logger.info('Rate limiting habilitado', {
        maxTokens: config.rateLimit.maxTokens,
        refillRate: config.rateLimit.refillRate,
        windowMs: config.rateLimit.windowMs
      });
    }

    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    app.use((req, res, next) => {
      res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block'
      });
      next();
    });

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

    app.use('/api', routes);

    app.use(errorMiddleware);

    module.exports = app;