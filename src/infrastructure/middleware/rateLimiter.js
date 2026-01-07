const logger = require('../utils/logger');

/**
 * Rate Limiter usando algoritmo Token Bucket
 * Mais flexível que sliding window para rajadas controladas
 */
class TokenBucketRateLimiter {
  constructor(options = {}) {
    this.maxTokens = options.maxTokens || 100; 
    this.refillRate = options.refillRate || 10; 
    this.windowMs = options.windowMs || 60000; 
    this.skipSuccessfulRequests = options.skipSuccessfulRequests || false;
    this.skipFailedRequests = options.skipFailedRequests || false;
    
    this.buckets = new Map();
    
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, this.windowMs);

    logger.info('Rate Limiter inicializado', {
      maxTokens: this.maxTokens,
      refillRate: this.refillRate,
      windowMs: this.windowMs
    });
  }

  getBucket(identifier) {
    const now = Date.now();
    let bucket = this.buckets.get(identifier);

    if (!bucket) {
      bucket = {
        tokens: this.maxTokens,
        lastRefill: now,
        requests: 0,
        blocked: 0
      };
      this.buckets.set(identifier, bucket);
    }

    const timePassed = (now - bucket.lastRefill) / 1000;
    const tokensToAdd = Math.floor(timePassed * this.refillRate);
    
    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(this.maxTokens, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }

    return bucket;
  }

  middleware() {
    return (req, res, next) => {
      const identifier = this.getIdentifier(req);
      const bucket = this.getBucket(identifier);
      
      bucket.requests++;

      if (bucket.tokens >= 1) {
        bucket.tokens -= 1;
        
        res.set({
          'X-RateLimit-Limit': this.maxTokens,
          'X-RateLimit-Remaining': Math.floor(bucket.tokens),
          'X-RateLimit-Reset': new Date(Date.now() + this.windowMs).toISOString()
        });

        logger.debug('Request permitida', {
          ip: identifier,
          tokensRemaining: bucket.tokens,
          totalRequests: bucket.requests
        });

        return next();
      } else {
        bucket.blocked++;
        
        logger.warn('Rate limit excedido', {
          ip: identifier,
          totalRequests: bucket.requests,
          blocked: bucket.blocked,
          userAgent: req.get('User-Agent')
        });

        res.set({
          'X-RateLimit-Limit': this.maxTokens,
          'X-RateLimit-Remaining': 0,
          'X-RateLimit-Reset': new Date(Date.now() + this.windowMs).toISOString(),
          'Retry-After': Math.ceil(this.windowMs / 1000)
        });

        return res.status(429).json({
          status: 'error',
          message: 'Muitas requisições. Tente novamente em alguns segundos.',
          retryAfter: Math.ceil(this.windowMs / 1000),
          timestamp: new Date().toISOString()
        });
      }
    };
  }

  getIdentifier(req) {
    // Prioridade: X-Forwarded-For > X-Real-IP > req.ip
    return req.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
           req.get('X-Real-IP') ||
           req.ip ||
           req.connection.remoteAddress ||
           'unknown';
  }

  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [identifier, bucket] of this.buckets.entries()) {
      // Remove buckets inativos por mais de 5 minutos
      if (now - bucket.lastRefill > 300000) {
        this.buckets.delete(identifier);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug(`Rate limiter cleanup: ${cleaned} buckets removidos`);
    }
  }

  getStats() {
    const stats = {
      totalBuckets: this.buckets.size,
      totalRequests: 0,
      totalBlocked: 0,
      topIPs: []
    };

    const ipStats = [];
    
    for (const [ip, bucket] of this.buckets.entries()) {
      stats.totalRequests += bucket.requests;
      stats.totalBlocked += bucket.blocked;
      
      ipStats.push({
        ip,
        requests: bucket.requests,
        blocked: bucket.blocked,
        tokens: bucket.tokens
      });
    }

    // Top 10 IPs por requests
    stats.topIPs = ipStats
      .sort((a, b) => b.requests - a.requests)
      .slice(0, 10);

    return stats;
  }

  destroy() {
    clearInterval(this.cleanupInterval);
    this.buckets.clear();
  }
}

/**
 * Factory function para diferentes tipos de rate limiting
 */
function createRateLimiter(type = 'default', options = {}) {
  const configs = {
    strict: {
      maxTokens: 30,
      refillRate: 5,
      windowMs: 60000
    },
    default: {
      maxTokens: 100,
      refillRate: 10,
      windowMs: 60000
    },
    lenient: {
      maxTokens: 200,
      refillRate: 20,
      windowMs: 60000
    }
  };

  const config = { ...configs[type], ...options };
  return new TokenBucketRateLimiter(config);
}

module.exports = {
  TokenBucketRateLimiter,
  createRateLimiter
};