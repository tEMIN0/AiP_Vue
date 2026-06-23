// Глава 10 - Vuex и Глава 3 - Валидация
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка загрузки аватаров
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Получение профиля пользователя
router.get('/:id', async (req, res) => {
  try {
    const user = await new Promise((resolve, reject) => {
      db.get(
        'SELECT id, username, email, avatar, bio, balance, role, theme, created_at FROM users WHERE id = ?',
        [req.params.id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Получение количества проектов
    const projectCount = await new Promise((resolve, reject) => {
      db.get(
        'SELECT COUNT(*) as count FROM projects WHERE author_id = ?',
        [req.params.id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row.count);
        }
      );
    });

    // Получение подписчиков
    const followers = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar 
         FROM subscriptions s 
         JOIN users u ON s.subscriber_id = u.id 
         WHERE s.author_id = ?`,
        [req.params.id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Получение подписок
    const following = await new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.username, u.avatar 
         FROM subscriptions s 
         JOIN users u ON s.author_id = u.id 
         WHERE s.subscriber_id = ?`,
        [req.params.id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    // Получение проектов пользователя
    const projects = await new Promise((resolve, reject) => {
      db.all(
        'SELECT id, title, description, type, tags, views, created_at FROM projects WHERE author_id = ? ORDER BY created_at DESC',
        [req.params.id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({
      ...user,
      projectCount,
      followersCount: followers.length,
      followingCount: following.length,
      followers,
      following,
      projects
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Обновление профиля
router.put('/:id', authenticateToken, upload.single('avatar'), async (req, res) => {
  const { username, bio, theme } = req.body;

  // Проверка прав доступа
  if (parseInt(req.params.id) !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  try {
    let updateQuery = 'UPDATE users SET username = ?, bio = ?, theme = ?';
    const params = [username, bio, theme];

    if (req.file) {
      updateQuery += ', avatar = ?';
      params.push('/uploads/avatars/' + req.file.filename);
    }

    updateQuery += ' WHERE id = ?';
    params.push(req.user.id);

    await new Promise((resolve, reject) => {
      db.run(updateQuery, params, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
