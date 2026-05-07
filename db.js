const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database.db");

db.serialize(() => {

  // autoresponders
  db.run(`
    CREATE TABLE IF NOT EXISTS autoresponders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase TEXT,
      response TEXT
    )
  `);

  // memory system (future use)
  db.run(`
    CREATE TABLE IF NOT EXISTS memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT,
      value TEXT
    )
  `);

  // settings
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setting TEXT,
      value TEXT
    )
  `);

});

module.exports = db;