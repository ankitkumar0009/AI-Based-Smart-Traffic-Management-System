const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function fix() {
  try {
    const hash = await bcrypt.hash('password123', 10);
    const conn = await mysql.createConnection({ 
        host: 'mysql-db', 
        user: 'root', 
        password: 'secret', 
        database: 'smart_traffic_db', 
        port: 3306 
    });
    await conn.execute("UPDATE Users SET password = ? WHERE email = 'admin@traffic.ai'", [hash]);
    console.log("Fixed admin password to 'password123'");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
fix();
