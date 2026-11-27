const Database = require('better-sqlite3');
const db = new Database('app.db');
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');   // better concurrency

db.exec(`
  CREATE TABLE IF NOT EXISTS tenants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
  )
`);

// ALWAYS use placeholders (?), never string concatenation
const insert = db.prepare('INSERT INTO tenants (name, email) VALUES (?, ?)');
const info = insert.run('Ana', 'ana@example.com');
console.log(info.lastInsertRowid);

const one  = db.prepare('SELECT * FROM tenants WHERE id = ?').get(1);   // one row
const many = db.prepare('SELECT * FROM tenants').all();                 // array

// Transactions: all-or-nothing
const createTenantWithSite = db.transaction((name, email, host) => {
  const t = db.prepare('INSERT INTO tenants (name, email) VALUES (?, ?)').run(name, email);
  db.prepare('INSERT INTO sites (tenant_id, hostname) VALUES (?, ?)').run(t.lastInsertRowid, host);
});
createTenantWithSite('Ben', 'ben@example.com', 'blog.localhost');