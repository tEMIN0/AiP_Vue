// Глава 10 - Vuex
const express = require('express');
const router = express.Router();
const db = require('../models/db');

// Получение данных для таблицы лидеров
router.get('/', async (req, res) => {
  try {
    // Топ по количеству проектов
    const topProjects = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar, COUNT(p.id) as project_count 
         FROM users u 
         LEFT JOIN projects p ON u.id = p.author_id 
         GROUP BY u.id 
         ORDER BY project_count DESC 
         LIMIT 50`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Топ по количеству подписчиков
    const topFollowers = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar, COUNT(s.id) as followers_count 
         FROM users u 
         LEFT JOIN subscriptions s ON u.id = s.author_id 
         GROUP BY u.id 
         ORDER BY followers_count DESC 
         LIMIT 50`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Топ по балансу COIN
    const topBalance = await new Promise((resolve, reject) => {
      db.all(
        `SELECT id, username, avatar, balance 
         FROM users 
         ORDER BY balance DESC 
         LIMIT 50`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({
      topProjects,
      topFollowers,
      topBalance
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
