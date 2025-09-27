const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class WhatsAppDatabase {
    constructor() {
        this.dbPath = path.join(__dirname, 'whatsapp_bot.db');
        this.initDatabase();
    }

    initDatabase() {
        this.db = new sqlite3.Database(this.dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
            } else {
                console.log('Connected to SQLite database');
                this.createTables();
            }
        });
    }

    createTables() {
        // Users table
        this.db.run(`CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            name TEXT,
            number TEXT,
            is_active INTEGER DEFAULT 1,
            joined_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Conversations table
        this.db.run(`CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            role TEXT,
            content TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (user_id)
        )`);

        // Context memory table
        this.db.run(`CREATE TABLE IF NOT EXISTS context_memory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            context_type TEXT,
            context_data TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (user_id)
        )`);
    }

    // User management
    addUser(userId, name, number) {
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT OR REPLACE INTO users (user_id, name, number) 
                        VALUES (?, ?, ?)`, 
                        [userId, name, number], 
                        function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }

    // Conversation management
    addConversation(userId, role, content) {
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO conversations (user_id, role, content) 
                        VALUES (?, ?, ?)`, 
                        [userId, role, content], 
                        function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }

    getConversationHistory(userId, limit = 10) {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT role, content FROM conversations 
                        WHERE user_id = ? 
                        ORDER BY timestamp DESC 
                        LIMIT ?`, 
                        [userId, limit], 
                        (err, rows) => {
                if (err) reject(err);
                else resolve(rows.reverse().map(row => ({
                    role: row.role,
                    content: row.content
                })));
            });
        });
    }

    clearConversation(userId) {
        return new Promise((resolve, reject) => {
            this.db.run(`DELETE FROM conversations WHERE user_id = ?`, 
                        [userId], 
                        function(err) {
                if (err) reject(err);
                else {
                    this.db.run(`DELETE FROM context_memory WHERE user_id = ?`, 
                                [userId], 
                                function(err2) {
                        if (err2) reject(err2);
                        else resolve(true);
                    });
                }
            });
        });
    }

    // Context memory
    storeContextMemory(userId, contextType, contextData) {
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT OR REPLACE INTO context_memory 
                        (user_id, context_type, context_data) 
                        VALUES (?, ?, ?)`, 
                        [userId, contextType, contextData], 
                        function(err) {
                if (err) reject(err);
                else resolve(true);
            });
        });
    }

    getContextMemory(userId) {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT context_type, context_data 
                        FROM context_memory 
                        WHERE user_id = ? 
                        ORDER BY updated_at DESC`, 
                        [userId], 
                        (err, rows) => {
                if (err) reject(err);
                else resolve(rows.map(row => ({
                    type: row.context_type,
                    data: row.context_data
                })));
            });
        });
    }

    close() {
        this.db.close();
    }
}

module.exports = WhatsAppDatabase;