// Глава 10 - Vuex
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken } = require('../middleware/auth');

// Подписка на автора
router.post('/', authenticateToken, async (req, res) => {
  const { authorId } = req.body;

  if (!authorId) {
    return res.status(400).json({ error: 'Author ID is required' });
  }

  if (parseInt(authorId) === req.user.id) {
    return res.status(400).json({ error: 'Cannot subscribe to yourself' });
  }

  try {
    // Проверка существования автора
    const author = await new Promise((resolve, reject) => {
      db.get('SELECT id FROM users WHERE id = ?', [authorId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    // Проверка существующей подписки
    const existing = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id FROM subscriptions WHERE subscriber_id = ? AND author_id = ?',
        [req.user.id, authorId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (existing) {
      return res.status(400).json({ error: 'Already subscribed' });
    }

    // Создание подписки
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO subscriptions (subscriber_id, author_id) VALUES (?, ?)',
        [req.user.id, authorId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    res.status(201).json({ message: 'Subscribed successfully' });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Отписка от автора
router.delete('/:authorId', authenticateToken, async (req, res) => {
  try {
    await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM subscriptions WHERE subscriber_id = ? AND author_id = ?',
        [req.user.id, req.params.authorId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    res.json({ message: 'Unsubscribed successfully' });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получение подписчиков автора
router.get('/followers/:authorId', async (req, res) => {
  try {
    const followers = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar, s.created_at 
         FROM subscriptions s 
         JOIN users u ON s.subscriber_id = u.id 
         WHERE s.author_id = ? 
         ORDER BY s.created_at DESC`,
        [req.params.authorId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json(followers);
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получение подписок пользователя
router.get('/following/:subscriberId', async (req, res) => {
  try {
    const following = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar, s.created_at 
         FROM subscriptions s 
         JOIN users u ON s.author_id = u.id 
         WHERE s.subscriber_id = ? 
         ORDER BY s.created_at DESC`,
        [req.params.subscriberId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json(following);
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
