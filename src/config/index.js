module.exports = {
  port: process.env.PORT || 3000,
  database: {
    client: 'sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true
  },
  csv: {
    separator: ';',
    path: process.env.CSV_PATH || './data/movielist.csv'
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.NODE_ENV === 'production' ? 'json' : 'simple'
  },
  cache: {
    defaultTTL: parseInt(process.env.CACHE_TTL) || 300, 
    intervalsTTL: parseInt(process.env.INTERVALS_CACHE_TTL) || 600, 
    enabled: process.env.CACHE_ENABLED == 'true'
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 60000, 
    maxTokens: parseInt(process.env.RATE_LIMIT_MAX) || 100,
    refillRate: parseInt(process.env.RATE_LIMIT_REFILL) || 10,
    enabled: process.env.RATE_LIMIT_ENABLED == 'true'
  },
  performance: {
    compressionEnabled: process.env.COMPRESSION_ENABLED == 'true',
    compressionLevel: parseInt(process.env.COMPRESSION_LEVEL) || 6
  }
};