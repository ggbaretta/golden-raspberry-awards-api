const AppError = require('../../core/errors/AppError');
const logger = require('../utils/logger');

module.exports = (err, req, res, next) => {
  const errorContext = {
    path: req.path,
    method: req.method,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString()
  };

  if (err instanceof AppError) {
    logger.warn(`[Business Error]: ${err.message}`, {
      statusCode: err.statusCode,
      ...errorContext
    });

    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      timestamp: errorContext.timestamp
    });
  }

  if (err.name === 'ValidationError') {
    logger.warn(`[Validation Error]: ${err.message}`, errorContext);
    
    return res.status(400).json({
      status: 'error',
      message: 'Dados de entrada inválidos',
      details: err.message,
      timestamp: errorContext.timestamp
    });
  }

  if (err.code && err.code.startsWith('SQLITE_')) {
    logger.error(`[Database Error]: ${err.message}`, {
      code: err.code,
      ...errorContext
    });

    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do banco de dados',
      timestamp: errorContext.timestamp
    });
  }

  logger.error(`[Critical Error]: ${err.message}`, {
    stack: err.stack,
    ...errorContext
  });

  const isProduction = process.env.NODE_ENV === 'production';
  
  return res.status(500).json({
    status: 'error',
    message: 'Erro interno do servidor',
    ...(isProduction ? {} : { details: err.message }),
    timestamp: errorContext.timestamp
  });
};