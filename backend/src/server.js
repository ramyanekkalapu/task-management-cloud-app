const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const { pool, initializeDb } = require('./db');
const { seedDefaults } = require('./seed');
const { authenticate } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.get('/tasks', authenticate, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'admin') {
      result = await pool.query(
        `SELECT tasks.*, users.name AS assigned_to_name
         FROM tasks
         LEFT JOIN users ON tasks.assigned_to = users.id
         ORDER BY tasks.created_at DESC`
      );
    } else {
      result = await pool.query(
        `SELECT tasks.*, users.name AS assigned_to_name
         FROM tasks
         LEFT JOIN users ON tasks.assigned_to = users.id
         WHERE tasks.assigned_to = $1
         ORDER BY tasks.created_at DESC`,
        [req.user.id]
      );
    }
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.post('/tasks', authenticate, async (req, res) => {
  try {
    const { title, description, status, assignedTo } = req.body;
    const assignedUserId = req.user.role === 'admin' ? assignedTo || req.user.id : req.user.id;

    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, assigned_to)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, description || '', status || 'pending', assignedUserId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.put('/tasks/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = existing.rows[0];
    if (req.user.role !== 'admin' && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'Not allowed to update this task' });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3
       WHERE id = $4
       RETURNING *`,
      [title ?? task.title, description ?? task.description, status ?? task.status, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/tasks/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = existing.rows[0];
    if (req.user.role !== 'admin' && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: 'Not allowed to delete this task' });
    }

    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

async function startServer() {
  try {
    await initializeDb();
    await seedDefaults();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
