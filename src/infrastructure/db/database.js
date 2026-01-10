const knex = require('knex');
const config = require('../../config');
const logger = require('../utils/logger');

const db = knex(config.database);

const initDb = async () => {
  try {
    logger.info('Initializing in-memory database...');
    
    const hasTable = await db.schema.hasTable('movies');
    
    if (!hasTable) {
      await db.schema.createTable('movies', table => {
        table.increments('id').primary();
        table.integer('year').notNullable().index();
        table.string('title', 500).notNullable();
        table.string('studios', 500);
        table.text('producers').notNullable();
        table.boolean('winner').defaultTo(false).index();
        table.timestamps(true, true);
      });
      
      logger.info('Movies table created successfully');
    } else {
      logger.info('Movies table already exists');
    }

    await createIndexes();
    
    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error(`Error initializing database: ${error.message}`);
    throw error;
  }
};

const createIndexes = async () => {
  try {
    await db.raw('CREATE INDEX IF NOT EXISTS idx_winner_year ON movies(winner, year)');
    
    await db.raw('CREATE INDEX IF NOT EXISTS idx_producers ON movies(producers)');
    
    logger.debug('Indexes created successfully');
  } catch (error) {
    logger.warn(`Warning creating indexes: ${error.message}`);
  }
};

const closeDb = async () => {
  try {
    await db.destroy();
    logger.info('Database connection closed');
  } catch (error) {
    logger.error(`Error closing database: ${error.message}`);
  }
};

process.on('SIGINT', async () => {
  logger.info('Received SIGINT, closing database...');
  await closeDb();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, closing database...');
  await closeDb();
  process.exit(0);
});

module.exports = { db, initDb, closeDb };