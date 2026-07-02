const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'mindwell_user',
  password: process.env.DB_PASSWORD || 'mindwell_pass_2024',
  database: process.env.DB_NAME || 'mindwell_db',
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  charset: 'utf8mb4'
});

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    logger.info('MySQL Database connected successfully');
    connection.release();
  } catch (error) {
    logger.error('Database connection failed:', error.message);
  }
};

module.exports = { pool, testConnection };
