const { initDB, db } = require('./src/config/db');

async function check() {
  try {
    await initDB();
    console.log('--- TABLES ---');
    const [tables] = await db.query('SHOW TABLES');
    console.log(tables);

    console.log('--- ARTICLES SCHEMA ---');
    const [cols] = await db.query('DESCRIBE articles');
    console.log(cols);

    console.log('--- USERS SCHEMA ---');
    const [uCols] = await db.query('DESCRIBE users');
    console.log(uCols);

    process.exit(0);
  } catch (err) {
    console.error('Diagnostic failed:', err);
    process.exit(1);
  }
}

check();
