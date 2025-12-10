import db from "../db/db.js";

export const UserModel = {
  
  async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        pass VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await db.query(query);
    console.log("✅ Users table is ready");
  },

  async addColumn(columnName, columnType = "VARCHAR(255)") {
    const query = `ALTER TABLE users ADD COLUMN ${columnName} ${columnType}`;
    try {
      await db.query(query);
      console.log(`✅ Column "${columnName}" added to users table`);
    } catch (err) {
      if (err.code === "ER_DUP_FIELDNAME") {
        console.log(`⚠️ Column "${columnName}" already exists`);
      } else {
        throw err;
      }
    }
  },

  async modifyColumn(columnName, newType) {
    const query = `ALTER TABLE users MODIFY COLUMN ${columnName} ${newType}`;
    await db.query(query);
    console.log(`✅ Column "${columnName}" modified to type ${newType}`);
  }
};
