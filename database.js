const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./chatbot.db");

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS memory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT,
            content TEXT
        )
    `);
});

module.exports = db;