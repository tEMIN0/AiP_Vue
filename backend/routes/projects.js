// Глава 10 - Vuex и Глава 3 - Валидация
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка загрузки файлов проектов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const projectId = req.body.projectId || 'temp';
    const uploadDir = path.join(__dirname, '../uploads/projects', projectId);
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

// Получение списка проектов с фильтрацией
router.get('/', async (req, res) => {
  try {
    const { search, author, type, sort = 'created_at', order = 'DESC', page = 1, limit = 20 } = req.query;
    
    let query = 'SELECT p.*, u.username as author_name, u.avatar as author_avatar FROM projects p JOIN users u ON p.author_id = u.id WHERE p.is_public = 1';
    const params = [];

    if (search) {
      query += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (author) {
      query += ' AND p.author_id = ?';
      params.push(author);
    }

    if (type) {
      query += ' AND p.type = ?';
      params.push(type);
    }

    // Сортировка
    const allowedSort = ['created_at', 'updated_at', 'views', 'title'];
    const sortField = allowedSort.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY p.${sortField} ${sortOrder}`;

    // Пагинация
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const projects = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Получение общего количества для пагинации
    let countQuery = 'SELECT COUNT(*) as total FROM projects p WHERE p.is_public = 1';
    const countParams = [];

    if (search) {
      countQuery += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    if (author) {
      countQuery += ' AND p.author_id = ?';
      countParams.push(author);
    }

    if (type) {
      countQuery += ' AND p.type = ?';
      countParams.push(type);
    }

    const countResult = await new Promise((resolve, reject) => {
      db.get(countQuery, countParams, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.json({
      projects,
      total: countResult.total,
      page: parseInt(page),
      totalPages: Math.ceil(countResult.total / limit)
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Получение конкретного проекта
router.get('/:id', async (req, res) => {
  try {
    const project = await new Promise((resolve, reject) => {
      db.get(
        `SELECT p.*, u.username as author_name, u.avatar as author_avatar 
         FROM projects p 
         JOIN users u ON p.author_id = u.id 
         WHERE p.id = ?`,
        [req.params.id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Увеличение счетчика просмотров
    await new Promise((resolve, reject) => {
      db.run('UPDATE projects SET views = views + 1 WHERE id = ?', [req.params.id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Получение версий проекта
    const versions = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM versions WHERE project_id = ? ORDER BY version_number DESC',
        [req.params.id],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ ...project, versions });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Создание проекта
router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  const { title, description, type, tags } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const tagsJson = tags ? JSON.stringify(tags.split(',').map(t => t.trim())) : '[]';

    const projectId = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO projects (title, description, type, tags, author_id) VALUES (?, ?, ?, ?, ?)',
        [title, description, type, tagsJson, req.user.id],
        function (err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    // Если загружен файл, создаем первую версию
    if (req.file) {
      const versionDir = path.join(__dirname, '../uploads/projects', projectId.toString(), 'versions', '1');
      if (!fs.existsSync(versionDir)) {
        fs.mkdirSync(versionDir, { recursive: true });
      }

      const newFilePath = path.join(versionDir, req.file.filename);
      fs.renameSync(req.file.path, newFilePath);

      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO versions (project_id, file_path, version_number, message) VALUES (?, ?, ?, ?)',
          [projectId, `/uploads/projects/${projectId}/versions/1/${req.file.filename}`, 1, 'Initial version'],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    }

    res.status(201).json({ id: projectId, message: 'Project created successfully' });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Обновление проекта
router.put('/:id', authenticateToken, async (req, res) => {
  const { title, description, type, tags } = req.body;

  try {
    // Проверка прав доступа
    const project = await new Promise((resolve, reject) => {
      db.get('SELECT author_id FROM projects WHERE id = ?', [req.params.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tagsJson = tags ? JSON.stringify(tags.split(',').map(t => t.trim())) : null;

    await new Promise((resolve, reject) => {
      const query = 'UPDATE projects SET title = ?, description = ?, type = ?, tags = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
      const params = [title, description, type, tagsJson, req.params.id];
      db.run(query, params, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ message: 'Project updated successfully' });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Удаление проекта
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const project = await new Promise((resolve, reject) => {
      db.get('SELECT author_id FROM projects WHERE id = ?', [req.params.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM versions WHERE project_id = ?', [req.params.id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM projects WHERE id = ?', [req.params.id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
