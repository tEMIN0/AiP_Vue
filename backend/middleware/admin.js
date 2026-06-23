// Глава 15 - Проверка роли администратора
const { authenticateToken } = require('./auth');
const db = require('../models/db');

// Проверка роли admin
const isAdmin = async (req, res, next) => {
  authenticateToken(req, res, async (err) => {
    if (err) return;

    try {
      const user = await new Promise((resolve, reject) => {
        db.get('SELECT role FROM users WHERE id = ?', [req.user.id], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });

      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });
};

module.exports = { isAdmin };
