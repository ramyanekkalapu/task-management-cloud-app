const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function seedDefaults() {
  const users = [
    { name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'admin' },
    { name: 'Normal User', email: 'user@example.com', password: 'user123', role: 'user' },
  ];

  for (const user of users) {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [user.email]);
    if (existing.rows.length === 0) {
      const passwordHash = await bcrypt.hash(user.password, 10);
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        [user.name, user.email, passwordHash, user.role]
      );
    }
  }
}

module.exports = { seedDefaults };
