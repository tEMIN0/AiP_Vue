// Глава 10 - Vuex и Глава 3 - Валидация
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка загрузки файлов версий
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const projectId = req.params.id;
    const uploadDir = path.join(__dirname, '../uploads/projects', projectId.toString(), 'temp');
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

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== '.md') {
      return cb(new Error('Only .md files are allowed'));
    }
    cb(null, true);
  }
});

// Создание новой версии проекта (списывает 1 COIN)
router.post('/:id', authenticateToken, upload.single('file'), async (req, res) => {
  const { message } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: 'File is required' });
  }

  try {
    // Проверка существования проекта
    const project = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM projects WHERE id = ?', [req.params.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Проверка прав доступа
    if (project.author_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Проверка баланса (COIN-система)
    const user = await new Promise((resolve, reject) => {
      db.get('SELECT balance FROM users WHERE id = ?', [req.user.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (user.balance < 1) {
      return res.status(400).json({ error: 'Insufficient COIN balance' });
    }

    // Получение следующего номера версии
    const lastVersion = await new Promise((resolve, reject) => {
      db.get(
        'SELECT version_number FROM versions WHERE project_id = ? ORDER BY version_number DESC LIMIT 1',
        [req.params.id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    const newVersionNumber = lastVersion ? lastVersion.version_number + 1 : 1;

    // Создание директории для версии
    const versionDir = path.join(__dirname, '../uploads/projects', req.params.id.toString(), 'versions', newVersionNumber.toString());
    if (!fs.existsSync(versionDir)) {
      fs.mkdirSync(versionDir, { recursive: true });
    }

    const newFilePath = path.join(versionDir, req.file.filename);
    fs.renameSync(req.file.path, newFilePath);

    // Списание 1 COIN
    await new Promise((resolve, reject) => {
      db.run('UPDATE users SET balance = balance - 1 WHERE id = ?', [req.user.id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Создание версии
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO versions (project_id, file_path, version_number, message) VALUES (?, ?, ?, ?)',
        [req.params.id, `/uploads/projects/${req.params.id}/versions/${newVersionNumber}/${req.file.filename}`, newVersionNumber, message || `Version ${newVersionNumber}`],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    // Обновление времени проекта
    await new Promise((resolve, reject) => {
      db.run('UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [req.params.id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.status(201).json({ message: 'Version created successfully', versionNumber: newVersionNumber });
  } catch (error) {
    console.error('Create version error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получение содержимого файла версии
router.get('/:id/:versionId', async (req, res) => {
  try {
    const version = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM versions WHERE project_id = ? AND id = ?',
        [req.params.id, req.params.versionId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!version) {
      return res.status(404).json({ error: 'Version not found' });
    }

    const filePath = path.join(__dirname, '..', version.file_path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    res.json({ content, version });
  } catch (error) {
    console.error('Get version error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
