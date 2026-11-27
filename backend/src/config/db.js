const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { INGREDIENTS, PRODUCTS, SAMPLE_MEMBERS, SAMPLE_REVIEWS } = require('../data/seedData');

let mysqlPool = null;
let sqliteDb = null;
let dbState = {
  engine: 'initializing', // 'mysql' | 'sqlite-fallback'
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3307),
  database: process.env.DB_NAME || 'skincare_db',
  cascadeEnabled: true,
  mysqlError: null,
  mysqlFixHint: null
};

const MYSQL_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role VARCHAR(20) NOT NULL DEFAULT 'member',
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'local',
    username VARCHAR(100) UNIQUE NULL,
    password_hash VARCHAR(255) NULL,
    line_user_id VARCHAR(128) UNIQUE NULL,
    display_name VARCHAR(150) NOT NULL,
    picture_url TEXT NULL,
    email VARCHAR(150) NULL,
    last_login_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS skin_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    skin_type VARCHAR(30) NOT NULL DEFAULT 'normal',
    concerns_json TEXT NOT NULL,
    budget_total INT NOT NULL DEFAULT 1500,
    budget_per_item INT NOT NULL DEFAULT 500,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_inci VARCHAR(180) NOT NULL,
    name_th VARCHAR(180) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'active',
    is_common_allergen TINYINT(1) NOT NULL DEFAULT 0,
    irritation_level VARCHAR(20) NOT NULL DEFAULT 'low',
    benefits_desc TEXT NULL,
    good_for_concerns TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS user_allergens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(120) NOT NULL,
    step_category VARCHAR(40) NOT NULL,
    usage_time VARCHAR(20) NOT NULL DEFAULT 'both',
    price INT NOT NULL,
    volume_ml INT NOT NULL DEFAULT 50,
    texture VARCHAR(200) NULL,
    accent_color VARCHAR(20) DEFAULT '#2F5D50',
    image_url MEDIUMTEXT NULL,
    suitable_skin_types TEXT NOT NULL,
    target_concerns TEXT NOT NULL,
    description TEXT NULL,
    full_inci TEXT NULL,
    external_url TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS product_ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    is_key_active TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS saved_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    list_type VARCHAR(30) NOT NULL DEFAULT 'wishlist',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL DEFAULT 5,
    skin_type_tag VARCHAR(100) NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS login_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    auth_provider VARCHAR(30) NOT NULL,
    identifier VARCHAR(150) NULL,
    logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS site_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    rating INT NOT NULL DEFAULT 5,
    highlight_tag VARCHAR(100) NULL,
    skin_type_tag VARCHAR(60) NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

const SQLITE_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL DEFAULT 'member',
    auth_provider TEXT NOT NULL DEFAULT 'local',
    username TEXT UNIQUE NULL,
    password_hash TEXT NULL,
    line_user_id TEXT UNIQUE NULL,
    display_name TEXT NOT NULL,
    picture_url TEXT NULL,
    email TEXT NULL,
    last_login_at TEXT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS skin_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    skin_type TEXT NOT NULL DEFAULT 'normal',
    concerns_json TEXT NOT NULL,
    budget_total INTEGER NOT NULL DEFAULT 1500,
    budget_per_item INTEGER NOT NULL DEFAULT 500,
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_inci TEXT NOT NULL,
    name_th TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'active',
    is_common_allergen INTEGER NOT NULL DEFAULT 0,
    irritation_level TEXT NOT NULL DEFAULT 'low',
    benefits_desc TEXT NULL,
    good_for_concerns TEXT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_allergens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    step_category TEXT NOT NULL,
    usage_time TEXT NOT NULL DEFAULT 'both',
    price INTEGER NOT NULL,
    volume_ml INTEGER NOT NULL DEFAULT 50,
    texture TEXT NULL,
    accent_color TEXT DEFAULT '#2F5D50',
    image_url TEXT NULL,
    suitable_skin_types TEXT NOT NULL,
    target_concerns TEXT NOT NULL,
    description TEXT NULL,
    full_inci TEXT NULL,
    external_url TEXT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS product_ingredients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    ingredient_id INTEGER NOT NULL,
    is_key_active INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS saved_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    list_type TEXT NOT NULL DEFAULT 'wishlist',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    skin_type_tag TEXT NULL,
    comment TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    auth_provider TEXT NOT NULL,
    identifier TEXT NULL,
    logged_in_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS site_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    rating INTEGER NOT NULL DEFAULT 5,
    highlight_tag TEXT NULL,
    skin_type_tag TEXT NULL,
    comment TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`
];

async function query(sql, params = []) {
  if (dbState.engine === 'mysql' && mysqlPool) {
    const [rows] = await mysqlPool.execute(sql, params);
    if (Array.isArray(rows)) {
      return rows;
    }
    return {
      insertId: rows.insertId,
      affectedRows: rows.affectedRows
    };
  }

  if (sqliteDb) {
    sqliteDb.exec('PRAGMA foreign_keys = ON;');
    const trimmed = sql.trim().toUpperCase();
    const stmt = sqliteDb.prepare(sql);
    const normalizedParams = params.map((p) => (p === undefined ? null : p));
    if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA')) {
      return stmt.all(...normalizedParams);
    }
    const res = stmt.run(...normalizedParams);
    return {
      insertId: Number(res.lastInsertRowid),
      affectedRows: Number(res.changes)
    };
  }

  throw new Error('Database is not initialized');
}

async function ensureSchemaUpgrades() {
  if (dbState.engine === 'mysql' && mysqlPool) {
    const [cols] = await mysqlPool.query('SHOW COLUMNS FROM users');
    const names = new Set(cols.map((c) => c.Field));
    if (!names.has('auth_provider')) {
      await mysqlPool.query(
        "ALTER TABLE users ADD COLUMN auth_provider VARCHAR(30) NOT NULL DEFAULT 'local' AFTER role"
      );
    }
    if (!names.has('last_login_at')) {
      await mysqlPool.query('ALTER TABLE users ADD COLUMN last_login_at DATETIME NULL AFTER email');
    }
  } else if (sqliteDb) {
    const cols = sqliteDb.prepare('PRAGMA table_info(users)').all();
    const names = new Set(cols.map((c) => c.name));
    if (!names.has('auth_provider')) {
      sqliteDb.exec("ALTER TABLE users ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'local'");
    }
    if (!names.has('last_login_at')) {
      sqliteDb.exec('ALTER TABLE users ADD COLUMN last_login_at TEXT NULL');
    }
  }

  // Normalize auth_provider on existing rows
  await query("UPDATE users SET auth_provider = 'admin' WHERE role = 'admin'");
  await query(
    "UPDATE users SET auth_provider = 'line' WHERE role = 'member' AND line_user_id IS NOT NULL AND line_user_id != ''"
  );
  await query(
    "UPDATE users SET auth_provider = 'local' WHERE role = 'member' AND (line_user_id IS NULL OR line_user_id = '')"
  );
}

function escSql(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (val instanceof Date) {
    const y = val.getFullYear();
    const mo = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    const h = String(val.getHours()).padStart(2, '0');
    const mi = String(val.getMinutes()).padStart(2, '0');
    const s = String(val.getSeconds()).padStart(2, '0');
    return `'${y}-${mo}-${d} ${h}:${mi}:${s}'`;
  }
  return "'" + String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

async function syncSqlDump() {
  if (process.env.VERCEL || process.env.DISABLE_SQL_DUMP === 'true') {
    return;
  }
  try {
    const users = await query('SELECT * FROM users ORDER BY id ASC');
    const profiles = await query('SELECT * FROM skin_profiles ORDER BY id ASC');
    const ingredients = await query('SELECT * FROM ingredients ORDER BY id ASC');
    const userAllergens = await query('SELECT * FROM user_allergens ORDER BY id ASC');
    const products = await query('SELECT * FROM products ORDER BY id ASC');
    const prodIngs = await query('SELECT * FROM product_ingredients ORDER BY id ASC');
    const savedItems = await query('SELECT * FROM saved_items ORDER BY id ASC');
    const reviews = await query('SELECT * FROM reviews ORDER BY id ASC');
    const loginLogs = await query('SELECT * FROM login_logs ORDER BY id ASC');
    const siteReviews = await query('SELECT * FROM site_reviews ORDER BY id ASC');

    const lines = [
      '-- ============================================================================',
      '-- SkinMatch (เว็บไซต์แนะนำสกินแคร์เฉพาะบุคคล) — Synchronized MySQL Dump',
      '-- Target: MySQL Port 3307 | Database: skincare_db | ON DELETE CASCADE Enabled',
      '-- ============================================================================',
      '',
      'CREATE DATABASE IF NOT EXISTS `skincare_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;',
      'USE `skincare_db`;',
      'SET FOREIGN_KEY_CHECKS = 0;',
      'DROP TABLE IF EXISTS `site_reviews`;',
      'DROP TABLE IF EXISTS `login_logs`;',
      'DROP TABLE IF EXISTS `reviews`;',
      'DROP TABLE IF EXISTS `saved_items`;',
      'DROP TABLE IF EXISTS `product_ingredients`;',
      'DROP TABLE IF EXISTS `user_allergens`;',
      'DROP TABLE IF EXISTS `skin_profiles`;',
      'DROP TABLE IF EXISTS `products`;',
      'DROP TABLE IF EXISTS `ingredients`;',
      'DROP TABLE IF EXISTS `users`;',
      'SET FOREIGN_KEY_CHECKS = 1;',
      ''
    ];

    for (const ddl of MYSQL_TABLES_SQL) {
      lines.push(`${ddl};\n`);
    }

    for (const u of users) {
      lines.push(
        `INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (${Number(u.id)}, ${escSql(u.role)}, ${escSql(u.auth_provider || 'local')}, ${escSql(u.username)}, ${escSql(u.password_hash)}, ${escSql(u.line_user_id)}, ${escSql(u.display_name)}, ${escSql(u.picture_url)}, ${escSql(u.email)}, ${escSql(u.last_login_at)}, ${escSql(u.created_at)});`
      );
    }
    for (const ing of ingredients) {
      lines.push(
        `INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (${Number(ing.id)}, ${escSql(ing.name_inci)}, ${escSql(ing.name_th)}, ${escSql(ing.category)}, ${Number(ing.is_common_allergen)}, ${escSql(ing.irritation_level)}, ${escSql(ing.benefits_desc)}, ${escSql(ing.good_for_concerns)});`
      );
    }
    for (const p of products) {
      lines.push(
        `INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (${Number(p.id)}, ${escSql(p.name)}, ${escSql(p.brand)}, ${escSql(p.step_category)}, ${escSql(p.usage_time)}, ${Number(p.price)}, ${Number(p.volume_ml)}, ${escSql(p.texture)}, ${escSql(p.accent_color)}, ${escSql(p.image_url)}, ${escSql(p.suitable_skin_types)}, ${escSql(p.target_concerns)}, ${escSql(p.description)}, ${escSql(p.full_inci)}, ${escSql(p.external_url)}, ${escSql(p.created_at)});`
      );
    }
    for (const pi of prodIngs) {
      lines.push(
        `INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (${Number(pi.id)}, ${Number(pi.product_id)}, ${Number(pi.ingredient_id)}, ${Number(pi.is_key_active)});`
      );
    }
    for (const sp of profiles) {
      lines.push(
        `INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (${Number(sp.id)}, ${Number(sp.user_id)}, ${escSql(sp.skin_type)}, ${escSql(sp.concerns_json)}, ${Number(sp.budget_total)}, ${Number(sp.budget_per_item)}, ${escSql(sp.updated_at)});`
      );
    }
    for (const ua of userAllergens) {
      lines.push(
        `INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (${Number(ua.id)}, ${Number(ua.user_id)}, ${Number(ua.ingredient_id)});`
      );
    }
    for (const si of savedItems) {
      lines.push(
        `INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (${Number(si.id)}, ${Number(si.user_id)}, ${Number(si.product_id)}, ${escSql(si.list_type)}, ${escSql(si.created_at)});`
      );
    }
    for (const rv of reviews) {
      lines.push(
        `INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (${Number(rv.id)}, ${Number(rv.user_id)}, ${Number(rv.product_id)}, ${Number(rv.rating)}, ${escSql(rv.skin_type_tag)}, ${escSql(rv.comment)}, ${escSql(rv.created_at)});`
      );
    }
    for (const lg of loginLogs) {
      lines.push(
        `INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (${Number(lg.id)}, ${Number(lg.user_id)}, ${escSql(lg.auth_provider)}, ${escSql(lg.identifier)}, ${escSql(lg.logged_in_at)});`
      );
    }
    for (const sr of siteReviews) {
      lines.push(
        `INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (${Number(sr.id)}, ${Number(sr.user_id)}, ${Number(sr.rating)}, ${escSql(sr.highlight_tag)}, ${escSql(sr.skin_type_tag)}, ${escSql(sr.comment)}, ${escSql(sr.created_at)}, ${escSql(sr.updated_at)});`
      );
    }

    const outDir = path.join(__dirname, '../../database');
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'skincare_db.sql'), lines.join('\n') + '\n', 'utf8');
  } catch (err) {
    console.warn('[DB] syncSqlDump warning:', err.message);
  }
}

async function seedIfNeeded() {
  await ensureSchemaUpgrades();

  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || '1234';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const existingAdmin = await query('SELECT id FROM users WHERE username = ?', [adminUsername]);
  if (existingAdmin.length === 0) {
    await query(
      'INSERT INTO users (role, auth_provider, username, password_hash, display_name) VALUES (?, ?, ?, ?, ?)',
      ['admin', 'admin', adminUsername, passwordHash, 'ผู้ดูแลระบบ (SkinMatch Admin)']
    );
  } else {
    await query(
      'UPDATE users SET password_hash = ?, role = ?, auth_provider = ? WHERE username = ?',
      [passwordHash, 'admin', 'admin', adminUsername]
    );
  }

  const existingIngredients = await query('SELECT COUNT(*) as cnt FROM ingredients');
  if (Number(existingIngredients[0].cnt) === 0) {
    for (const ing of INGREDIENTS) {
      await query(
        `INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ing.id,
          ing.name_inci,
          ing.name_th,
          ing.category,
          ing.is_common_allergen,
          ing.irritation_level,
          ing.benefits_desc,
          JSON.stringify(ing.good_for_concerns || [])
        ]
      );
    }
  }

  const existingProducts = await query('SELECT COUNT(*) as cnt FROM products');
  if (Number(existingProducts[0].cnt) === 0) {
    for (const prod of PRODUCTS) {
      await query(
        `INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          prod.id,
          prod.name,
          prod.brand,
          prod.step_category,
          prod.usage_time,
          prod.price,
          prod.volume_ml,
          prod.texture,
          prod.accent_color || '#2F5D50',
          prod.image_url || '',
          JSON.stringify(prod.suitable_skin_types || []),
          JSON.stringify(prod.target_concerns || []),
          prod.description,
          prod.full_inci || '',
          prod.external_url
        ]
      );

      for (const item of prod.ingredients || []) {
        await query(
          'INSERT INTO product_ingredients (product_id, ingredient_id, is_key_active) VALUES (?, ?, ?)',
          [prod.id, item.id, item.is_key_active ? 1 : 0]
        );
      }
    }
  }

  const existingMembers = await query("SELECT COUNT(*) as cnt FROM users WHERE role = 'member'");
  if (Number(existingMembers[0].cnt) === 0) {
    const memberIds = [];
    for (const m of SAMPLE_MEMBERS) {
      const res = await query(
        'INSERT INTO users (role, auth_provider, line_user_id, display_name, picture_url) VALUES (?, ?, ?, ?, ?)',
        ['member', 'line', m.line_user_id, m.display_name, m.picture_url]
      );
      const uid = res.insertId;
      memberIds.push(uid);

      await query(
        'INSERT INTO skin_profiles (user_id, skin_type, concerns_json, budget_total, budget_per_item) VALUES (?, ?, ?, ?, ?)',
        [uid, m.skin_type, JSON.stringify(m.concerns), m.budget_total, m.budget_per_item]
      );

      for (const ingId of m.allergens) {
        await query('INSERT INTO user_allergens (user_id, ingredient_id) VALUES (?, ?)', [uid, ingId]);
      }
    }

    for (const rev of SAMPLE_REVIEWS) {
      const uid = memberIds[rev.member_index];
      if (uid) {
        await query(
          'INSERT INTO reviews (user_id, product_id, rating, skin_type_tag, comment) VALUES (?, ?, ?, ?, ?)',
          [uid, rev.product_id, rev.rating, rev.skin_type_tag, rev.comment]
        );
      }
    }
  }

  // Ensure initial login history exists for existing users so Admin can inspect immediately
  const existingLogs = await query('SELECT COUNT(*) as cnt FROM login_logs');
  if (Number(existingLogs[0].cnt) === 0) {
    const allUsers = await query('SELECT id, role, auth_provider, username, line_user_id, created_at FROM users ORDER BY id ASC');
    for (const u of allUsers) {
      const provider =
        u.role === 'admin' ? 'admin' : u.line_user_id ? 'line' : u.auth_provider || 'local';
      const ident = u.username ? `@${u.username}` : u.line_user_id || `user#${u.id}`;
      await query(
        'INSERT INTO login_logs (user_id, auth_provider, identifier) VALUES (?, ?, ?)',
        [u.id, provider, ident]
      );
      await query('UPDATE users SET last_login_at = COALESCE(last_login_at, created_at) WHERE id = ?', [
        u.id
      ]);
    }
  }

  // Seed initial realistic website reviews if empty
  const existingSiteReviews = await query('SELECT COUNT(*) as cnt FROM site_reviews');
  if (Number(existingSiteReviews[0].cnt) === 0) {
    const SKIN_TH = {
      oily: 'ผิวมัน',
      dry: 'ผิวแห้ง',
      combination: 'ผิวผสม',
      sensitive: 'ผิวแพ้ง่าย',
      normal: 'ผิวธรรมดา'
    };
    const SEED_SITE_REVIEWS = [
      {
        rating: 5,
        highlight: 'คัดกรองสารแพ้แม่น',
        comment:
          'ปกติซื้อสกินแคร์ทีไรต้องมานั่งเพ่งฉลากหลังกล่องเองตลอด เว็บนี้เลือกสารที่แพ้ไว้ครั้งเดียวแล้วตัดของที่มีน้ำหอมกับแอลกอฮอล์ออกให้ทันที ประหยัดเวลาและไม่ต้องเสี่ยงหน้าพังแล้วครับ',
        daysAgo: 46
      },
      {
        rating: 5,
        highlight: 'จัดเซ็ตตรงงบ',
        comment:
          'ชอบฟีเจอร์ตั้งงบ 1,500 บาทแล้วจัดให้ครบ 4 ขั้นตอนเช้า–เย็นแบบไม่เกินงบเลย ได้ของจริงที่หาซื้อได้ตาม Watsons ไม่ต้องมานั่งบวกราคาเองทีละขวด',
        daysAgo: 38
      },
      {
        rating: 5,
        highlight: 'อ่านฉลาก INCI ง่าย',
        comment:
          'หน้าอธิบายส่วนผสม INCI เข้าใจง่ายมาก บอกชัดเจนเลยว่าสารไหนช่วยเรื่องอะไรและโอกาสระคายเคืองระดับไหน มือใหม่หัดดูแลผิวอย่างเราอ่านแล้วเก็ตทันที',
        daysAgo: 31
      },
      {
        rating: 4,
        highlight: 'ใช้งานลื่นและเข้าใจง่าย',
        comment:
          'หน้าตาเว็บสะอาดตา ใช้ง่ายมาก ล็อกอินผ่าน LINE ปุ๊บก็เซฟ Routine เช้า–เย็นเก็บไว้ดูตอนไปซื้อของได้เลย อยากให้เพิ่มแบรนด์เกาหลีเข้ามาอีกเรื่อยๆ ค่ะ',
        daysAgo: 24
      },
      {
        rating: 5,
        highlight: 'คัดกรองสารแพ้แม่น',
        comment:
          'ผิวแพ้ง่ายมาก แพ้ทั้งน้ำหอมและ SLS พอเข้าหน้าแคตตาล็อกแล้วมีป้ายเตือนสีแดงกับปุ่มซ่อนสินค้าที่มีสารที่เราแพ้คือสบายใจขึ้นเยอะเลยค่ะ',
        daysAgo: 18
      },
      {
        rating: 5,
        highlight: 'จัดเซ็ตตรงงบ',
        comment:
          'เป็นนักศึกษางบไม่เยอะ ตั้งงบไว้ 1,000 ต้นๆ ระบบยังจัดคลีนเซอร์ เซรั่ม มอยส์เจอร์ และกันแดดให้ครบแถมเหลือเงินทอน คุ้มเกินคาดครับ',
        daysAgo: 12
      },
      {
        rating: 5,
        highlight: 'อ่านฉลาก INCI ง่าย',
        comment:
          'ดีใจที่มีเว็บเช็กฉลากจริงแบบนี้ ไม่ใช่แค่โฆษณาหน้าขวด เทียบสารก่อภูมิแพ้ให้เห็นตรงๆ พร้อมลิงก์ไปเช็กราคาร้านจริง สะดวกมาก',
        daysAgo: 8
      },
      {
        rating: 4,
        highlight: 'ใช้งานลื่นและเข้าใจง่าย',
        comment:
          'ทำแบบประเมินผิวแค่ไม่ถึงนาทีก็ได้คำตอบเลย แถมบอกคะแนนความเหมาะสมเป็นเปอร์เซ็นต์ให้เทียบกันง่ายดีครับ ใช้เลือกกันแดดใหม่ได้ถูกใจมาก',
        daysAgo: 4
      },
      {
        rating: 5,
        highlight: 'คัดกรองสารแพ้แม่น',
        comment:
          'เคยแพ้ Essential Oils โดยไม่รู้ตัว พอลองใช้เว็บนี้กรองดูถึงเห็นว่าหลายตัวที่เคยใช้มีสารนี้ซ่อนอยู่ ตอนนี้เปลี่ยนตามเซ็ตที่เว็บจัดให้แล้วผิวนิ่งขึ้นมากค่ะ',
        daysAgo: 1
      }
    ];

    const members = await query(
      `SELECT u.id, sp.skin_type
       FROM users u
       LEFT JOIN skin_profiles sp ON sp.user_id = u.id
       WHERE u.role = 'member'
       ORDER BY u.id ASC
       LIMIT 9`
    );

    for (let i = 0; i < Math.min(members.length, SEED_SITE_REVIEWS.length); i += 1) {
      const m = members[i];
      const item = SEED_SITE_REVIEWS[i];
      const dt = new Date();
      dt.setDate(dt.getDate() - item.daysAgo);
      const y = dt.getFullYear();
      const mo = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      const ts = `${y}-${mo}-${d} 14:${String((i * 7 + 12) % 60).padStart(2, '0')}:00`;
      const skinLabel = SKIN_TH[m.skin_type] || 'ผิวแพ้ง่าย';

      await query(
        `INSERT INTO site_reviews (user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [m.id, item.rating, item.highlight, skinLabel, item.comment, ts, ts]
      );
    }
  }

  await syncSqlDump();
}

function buildMysqlSsl(host) {
  const envSsl = String(process.env.DB_SSL || '').toLowerCase();
  const isTiDB = String(host || '').toLowerCase().includes('tidbcloud.com');
  if (envSsl === 'false' || envSsl === '0') return undefined;
  if (envSsl === 'true' || envSsl === '1' || isTiDB) {
    return {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
    };
  }
  return undefined;
}

async function initMySQL() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT || 3307);
  const user = process.env.DB_USER || 'admin';
  const password = process.env.DB_PASSWORD || '1234';
  const dbName = process.env.DB_NAME || 'skincare_db';
  const ssl = buildMysqlSsl(host);

  try {
    const bootstrapConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      ...(ssl ? { ssl } : {}),
      connectTimeout: 10000
    });
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();
  } catch (bootstrapErr) {
    // Allow restricted cloud DB users when the target database already exists
    if (bootstrapErr.code !== 'ER_DBACCESS_DENIED_ERROR' && bootstrapErr.code !== 'ER_ACCESS_DENIED_ERROR') {
      throw bootstrapErr;
    }
  }

  mysqlPool = mysql.createPool({
    host,
    port,
    user,
    password,
    database: dbName,
    ...(ssl ? { ssl } : {}),
    waitForConnections: true,
    connectionLimit: process.env.VERCEL ? 5 : 10,
    enableKeepAlive: true,
    charset: 'utf8mb4'
  });

  for (const ddl of MYSQL_TABLES_SQL) {
    await mysqlPool.query(ddl);
  }

  // Ensure products.image_url supports larger inline data URLs on cloud deployments
  try {
    await mysqlPool.query('ALTER TABLE products MODIFY COLUMN image_url MEDIUMTEXT NULL');
  } catch (_err) {
    // Ignore if already MEDIUMTEXT or engine does not require alteration
  }

  dbState = {
    engine: 'mysql',
    host,
    port,
    database: dbName,
    sslEnabled: Boolean(ssl),
    cascadeEnabled: true,
    mysqlError: null,
    mysqlFixHint: null
  };

  await seedIfNeeded();
  console.log(
    `[DB] Connected to MySQL/TiDB (${host}:${port}/${dbName}${ssl ? ' · TLS' : ''}) with ON DELETE CASCADE.`
  );
}

async function initSQLiteFallback(mysqlErr) {
  const { DatabaseSync } = require('node:sqlite');
  const dbDir = path.join(__dirname, '../../database');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const sqlitePath = path.join(dbDir, 'skincare_local.sqlite');
  sqliteDb = new DatabaseSync(sqlitePath);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');

  for (const ddl of SQLITE_TABLES_SQL) {
    sqliteDb.exec(ddl);
  }

  let hint = 'ตรวจสอบค่า DB_HOST, DB_PORT, DB_USER, DB_PASSWORD ในไฟล์ backend/.env';
  if (mysqlErr && String(mysqlErr.message).includes('mysql_native_password')) {
    hint =
      "MySQL 8.4 ปิดปลั๊กอิน mysql_native_password ของ user 'admin' ไว้ ให้รัน SQL: ALTER USER 'admin'@'%' IDENTIFIED WITH caching_sha2_password BY '1234'; FLUSH PRIVILEGES;";
  }

  dbState = {
    engine: 'sqlite-fallback',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3307),
    database: process.env.DB_NAME || 'skincare_db',
    cascadeEnabled: true,
    mysqlError: mysqlErr ? mysqlErr.message : 'Unavailable',
    mysqlFixHint: hint
  };

  await seedIfNeeded();
  console.warn(`[DB] MySQL port ${dbState.port} note: ${dbState.mysqlError}`);
  console.warn('[DB] Running with ON DELETE CASCADE & auto-synced skincare_db.sql.');
}

let initPromise = null;

async function initDatabase() {
  try {
    await initMySQL();
  } catch (err) {
    // On Vercel serverless (read-only filesystem), surface TiDB/MySQL connection errors directly
    if (process.env.VERCEL) {
      dbState = {
        ...dbState,
        engine: 'error',
        mysqlError: err.message
      };
      throw err;
    }
    await initSQLiteFallback(err);
  }
  return dbState;
}

async function ensureDatabaseReady() {
  if (dbState.engine === 'mysql' || dbState.engine === 'sqlite-fallback') {
    return dbState;
  }
  if (!initPromise) {
    initPromise = initDatabase().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

function getDbState() {
  return dbState;
}

module.exports = {
  initDatabase,
  ensureDatabaseReady,
  initMySQL,
  query,
  syncSqlDump,
  getDbState
};
