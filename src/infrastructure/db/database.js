const knex = require('knex');
const config = require('../../config');
const logger = require('../utils/logger');

const db = knex(config.database);

const initDb = async () => {
  try {
    logger.info('Inicializando banco de dados em memória...');
    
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
      
      logger.info('Tabela movies criada com sucesso');
    } else {
      logger.info('Tabela movies já existe');
    }

    await createIndexes();
    
    logger.info('Banco de dados inicializado com sucesso');
  } catch (error) {
    logger.error(`Erro na inicialização do banco: ${error.message}`);
    throw error;
  }
};

const createIndexes = async () => {
  try {
    await db.raw('CREATE INDEX IF NOT EXISTS idx_winner_year ON movies(winner, year)');
    
    await db.raw('CREATE INDEX IF NOT EXISTS idx_producers ON movies(producers)');
    
    logger.debug('Índices criados com sucesso');
  } catch (error) {
    logger.warn(`Aviso na criação de índices: ${error.message}`);
  }
};

const closeDb = async () => {
  try {
    await db.destroy();
    logger.info('Conexão com banco de dados fechada');
  } catch (error) {
    logger.error(`Erro ao fechar banco: ${error.message}`);
  }
};

process.on('SIGINT', async () => {
  logger.info('Recebido SIGINT, fechando banco de dados...');
  await closeDb();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Recebido SIGTERM, fechando banco de dados...');
  await closeDb();
  process.exit(0);
});

module.exports = { db, initDb, closeDb };