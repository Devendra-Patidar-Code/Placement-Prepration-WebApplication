/**
 * MediCaps HireReady - Database Initializer
 * Creates schema and seeds starter data for placement preparation
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'medicaps_hireready';

  console.log('--------------------------------------------------');
  console.log('MediCaps HireReady: Initializing MySQL Database...');
  console.log(`Connecting to MySQL host: ${host}:${port} as ${user}...`);

  let connection;
  try {
    // Connect without database first to ensure database exists
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true
    });

    console.log(' Connected to MySQL server.');

    // Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(` Database '${database}' ready.`);

    // Switch to database
    await connection.changeUser({ database });

    // Read and run database.sql
    const schemaPath = path.join(__dirname, 'database.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await connection.query(schemaSql);
      console.log(' Database schema tables created successfully.');
    }

    // Read and run seed.sql
    const seedPath = path.join(__dirname, 'seed.sql');
    if (fs.existsSync(seedPath)) {
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await connection.query(seedSql);
      console.log(' Starter questions, companies, and placement drives seeded.');
    }

    // Ensure default passwords are fresh bcrypt hashes
    const salt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash('Admin@123', salt);
    const studentHash = await bcrypt.hash('Student@123', salt);

    await connection.query(
      'UPDATE users SET password = ? WHERE email = ?',
      [adminHash, 'admin@medicaps.ac.in']
    );
    await connection.query(
      'UPDATE users SET password = ? WHERE email IN (?, ?, ?)',
      [studentHash, 'student@medicaps.ac.in', 'priya.patel@medicaps.ac.in', 'rohan.verma@medicaps.ac.in']
    );
    console.log(' Default credentials secured with fresh bcrypt hashes:');
    console.log('   - Admin:   admin@medicaps.ac.in   / Admin@123');
    console.log('   - Student: student@medicaps.ac.in / Student@123');
    console.log(' Database initialization completed successfully!');
    console.log('--------------------------------------------------');
  } catch (error) {
    console.error(' Error initializing database:', error.message);
    console.error('Please verify that:');
    console.error(' 1. MySQL service is running on your machine (e.g., MySQL 8.0 or XAMPP).');
    console.error(' 2. DB credentials in .env match your local MySQL configuration.');
    console.error(' 3. Run: npm run init-db after configuring .env.');
    console.log('--------------------------------------------------');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
