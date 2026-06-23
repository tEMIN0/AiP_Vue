// Глава 10 - Vuex и Глава 15 - Админ-панель
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { isAdmin } = require('../middleware/admin');

// Получение всех пользователей (для админки)
router.get('/users', isAdmin, async (req, res) => {
  try {
    const users = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.email, u.balance, u.role, u.created_at,
         COUNT(p.id) as project_count 
         FROM users u 
         LEFT JOIN projects p ON u.id = p.author_id 
         GROUP BY u.id 
         ORDER BY u.created_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Обновление пользователя (админ)
router.put('/users/:id', isAdmin, async (req, res) => {
  const { balance, role } = req.body;

  try {
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE users SET balance = ?, role = ? WHERE id = ?',
        [balance, role, req.params.id],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получение всех проектов (для админки)
router.get('/projects', isAdmin, async (req, res) => {
  try {
    const projects = await new Promise((resolve, reject) => {
      db.all(
        `SELECT p.*, u.username as author_name, COUNT(v.id) as version_count 
         FROM projects p 
         JOIN users u ON p.author_id = u.id 
         LEFT JOIN versions v ON p.id = v.project_id 
         GROUP BY p.id 
         ORDER BY p.created_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Обновление статуса проекта (админ)
router.put('/projects/:id/status', isAdmin, async (req, res) => {
  const { status } = req.body;

  try {
    await new Promise((resolve, reject) => {
      db.run(
        'UPDATE projects SET status = ? WHERE id = ?',
        [status, req.params.id],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    res.json({ message: 'Project status updated successfully' });
  } catch (error) {
    console.error('Update project status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
