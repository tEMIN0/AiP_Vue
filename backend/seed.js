// Глава 10 - Работа с базой данных
const db = require('./models/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Функция для генерации случайных данных
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const usernames = ['writer1', 'journalist_pro', 'news_hunter', 'story_teller', 'reporter_x', 'media_guru', 'press_agent', 'editor_in_chief', 'correspondent', 'bureau_chief'];
const projectTitles = [
  'Climate Change Investigation', 'Local Politics Deep Dive', 'Tech Industry Analysis', 
  'Healthcare System Review', 'Education Reform Proposal', 'Economic Trends Report',
  'Social Media Impact Study', 'Urban Development Plan', 'Environmental Conservation',
  'Cultural Heritage Documentation', 'Sports Industry Overview', 'Entertainment Business',
  'Science Breakthrough Coverage', 'International Relations Analysis', 'Human Rights Report'
];
const projectTypes = ['Investigation', 'News', 'Opinion', 'Analysis', 'Feature', 'Review'];
const projectTags = ['politics', 'technology', 'health', 'education', 'economy', 'environment', 'culture', 'sports', 'science', 'human-rights'];

async function seed() {
  console.log('Starting database seeding...');

  try {
    // Ждем инициализации таблиц
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Очистка существующих данных
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM subscriptions', (err) => err ? reject(err) : resolve());
    });
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM versions', (err) => err ? reject(err) : resolve());
    });
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM projects', (err) => err ? reject(err) : resolve());
    });
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM users', (err) => err ? reject(err) : resolve());
    });

    console.log('Cleared existing data');

    // Создание админа
    const adminPassword = await bcrypt.hash('adminadmin', 10);
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (username, email, password, role, balance) VALUES (?, ?, ?, ?, ?)',
        ['admin', 'admin@journalisthub.com', adminPassword, 'admin', 1000],
        (err) => err ? reject(err) : resolve()
      );
    });
    console.log('Created admin user');

    // Создание тестового пользователя
    const testPassword = await bcrypt.hash('testtest', 10);
    const testUserId = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO users (username, email, password, role, balance) VALUES (?, ?, ?, ?, ?)',
        ['test', 'test@journalisthub.com', testPassword, 'user', 200],
        function (err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
    console.log('Created test user');

    // Создание случайных пользователей
    const userIds = [testUserId];
    for (let i = 0; i < 10; i++) {
      const username = usernames[i];
      const password = await bcrypt.hash('password', 10);
      const userId = await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO users (username, email, password, role, balance) VALUES (?, ?, ?, ?, ?)',
          [username, `${username}@example.com`, password, 'user', 200],
          function (err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
      userIds.push(userId);
    }
    console.log('Created random users');

    // Создание проектов
    const projectIds = [];
    for (let i = 0; i < 30; i++) {
      const authorId = randomItem(userIds);
      const title = randomItem(projectTitles);
      const type = randomItem(projectTypes);
      const tags = JSON.stringify([randomItem(projectTags), randomItem(projectTags)]);

      const projectId = await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO projects (title, description, type, tags, author_id) VALUES (?, ?, ?, ?, ?)',
          [title, `This is a detailed ${type.toLowerCase()} about ${title.toLowerCase()}`, type, tags, authorId],
          function (err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });
      projectIds.push(projectId);

      // Создание версий для проекта
      const versionCount = randomInt(1, 3);
      for (let v = 1; v <= versionCount; v++) {
        const versionDir = path.join(__dirname, 'uploads/projects', projectId.toString(), 'versions', v.toString());
        if (!fs.existsSync(versionDir)) {
          fs.mkdirSync(versionDir, { recursive: true });
        }

        const fileName = `version_${v}.md`;
        const filePath = path.join(versionDir, fileName);
        const content = `# ${title}\n\n## Version ${v}\n\nThis is the content of version ${v}.\n\nAuthor: User ${authorId}\nDate: ${new Date().toISOString()}\n\n## Introduction\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\n## Main Content\n\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n\n## Conclusion\n\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.`;

        fs.writeFileSync(filePath, content);

        await new Promise((resolve, reject) => {
          db.run(
            'INSERT INTO versions (project_id, file_path, version_number, message) VALUES (?, ?, ?, ?)',
            [projectId, `/uploads/projects/${projectId}/versions/${v}/${fileName}`, v, `Version ${v}`],
            (err) => err ? reject(err) : resolve()
          );
        });
      }
    }
    console.log('Created projects with versions');

    // Создание подписок
    for (let i = 0; i < userIds.length; i++) {
      const subscriberId = userIds[i];
      const subscriptionsCount = randomInt(1, 5);
      for (let j = 0; j < subscriptionsCount; j++) {
        const authorId = randomItem(userIds);
        if (authorId !== subscriberId) {
          try {
            await new Promise((resolve, reject) => {
              db.run(
                'INSERT OR IGNORE INTO subscriptions (subscriber_id, author_id) VALUES (?, ?)',
                [subscriberId, authorId],
                (err) => err ? reject(err) : resolve()
              );
            });
          } catch (e) {
            // Игнорируем дубликаты
          }
        }
      }
    }
    console.log('Created subscriptions');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
