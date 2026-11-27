-- ============================================================================
-- SkinMatch (เว็บไซต์แนะนำสกินแคร์เฉพาะบุคคล) — Synchronized MySQL Dump
-- Target: MySQL Port 3307 | Database: skincare_db | ON DELETE CASCADE Enabled
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `skincare_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `skincare_db`;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `site_reviews`;
DROP TABLE IF EXISTS `login_logs`;
DROP TABLE IF EXISTS `reviews`;
DROP TABLE IF EXISTS `saved_items`;
DROP TABLE IF EXISTS `product_ingredients`;
DROP TABLE IF EXISTS `user_allergens`;
DROP TABLE IF EXISTS `skin_profiles`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `ingredients`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE IF NOT EXISTS users (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skin_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    skin_type VARCHAR(30) NOT NULL DEFAULT 'normal',
    concerns_json TEXT NOT NULL,
    budget_total INT NOT NULL DEFAULT 1500,
    budget_per_item INT NOT NULL DEFAULT 500,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_inci VARCHAR(180) NOT NULL,
    name_th VARCHAR(180) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'active',
    is_common_allergen TINYINT(1) NOT NULL DEFAULT 0,
    irritation_level VARCHAR(20) NOT NULL DEFAULT 'low',
    benefits_desc TEXT NULL,
    good_for_concerns TEXT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_allergens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    is_key_active TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS saved_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    list_type VARCHAR(30) NOT NULL DEFAULT 'wishlist',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL DEFAULT 5,
    skin_type_tag VARCHAR(100) NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    auth_provider VARCHAR(30) NOT NULL,
    identifier VARCHAR(150) NULL,
    logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    rating INT NOT NULL DEFAULT 5,
    highlight_tag VARCHAR(100) NULL,
    skin_type_tag VARCHAR(60) NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (1, 'admin', 'admin', 'admin', '$2b$10$imwmlyrX6gK4JG3Z9sBz6uBNhBk9UJDUUQEr2DqaxKKMH8KYrpOae', NULL, 'ผู้ดูแลระบบ (SkinMatch Admin)', NULL, NULL, '2026-11-27 15:29:24', '2026-11-20 14:41:51');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (2, 'member', 'line', NULL, NULL, 'U_demo_member_pimchanok', 'พิมพ์ชนก', '', NULL, '2026-11-20 14:41:51', '2026-11-20 14:41:51');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (3, 'member', 'line', NULL, NULL, 'U_demo_member_napat', 'ณภัทร', '', NULL, '2026-11-20 14:41:51', '2026-11-20 14:41:51');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (4, 'member', 'line', NULL, NULL, 'Uf139d239e4a1d51d71a449cd21164ed8', 'bf', 'https://profile.line-scdn.net/0hpFQKGjv8L2l8MjPVJmhRVwxiLANfQ3Z7AwM1Chs7I1oUC2g2V1xiWk0zJQtJC2g7VgBoWE8ydw1eRR02FgoSRxtBHwQYXAw9VTphCTBscDo0QQtdGTVmcBI7Lx0xBwBpBxVmSihnBF8cZBtILAoOWkBzIz85Sw93EGVDP3kAQeoTMFg8UVRjCkg2dFjC', NULL, '2026-11-20 09:19:39', '2026-11-20 14:43:28');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (5, 'member', 'local', 'fern2269', '$2b$10$dfloYJy0Dk2um1G8m20Bju1QYKhLxUpPH0EeaptF9tUbL4XjuZ8Oe', NULL, 'fern', NULL, NULL, '2026-11-20 09:15:06', '2026-11-20 16:14:46');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (6, 'member', 'line', NULL, NULL, 'U_hist_praewa01', 'แพรวา', NULL, NULL, '2026-11-19 10:34:54', '2026-09-28 15:47:05');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (7, 'member', 'local', 'karn_sk', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'กานต์', NULL, NULL, '2026-11-16 10:53:23', '2026-10-02 23:52:27');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (8, 'member', 'line', NULL, NULL, 'U_hist_mint02', 'มิ้นท์', NULL, NULL, '2026-11-25 14:42:10', '2026-10-06 14:09:25');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (9, 'member', 'local', 'thanakorn99', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'ธนกร', NULL, NULL, '2026-11-16 09:32:15', '2026-10-10 20:46:04');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (10, 'member', 'line', NULL, NULL, 'U_hist_ingfah03', 'อิงฟ้า', NULL, NULL, '2026-11-22 16:38:34', '2026-10-14 11:37:51');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (11, 'member', 'local', 'pond_dev', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'ปอนด์', NULL, NULL, '2026-11-17 13:28:50', '2026-10-17 08:39:45');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (12, 'member', 'line', NULL, NULL, 'U_hist_ploysai04', 'พลอยใส', NULL, NULL, '2026-11-17 18:28:15', '2026-10-21 08:35:41');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (13, 'member', 'local', 'boss_pt', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'บอส', NULL, NULL, '2026-11-25 19:07:47', '2026-10-25 09:05:51');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (14, 'member', 'line', NULL, NULL, 'U_hist_namwan05', 'น้ำหวาน', NULL, NULL, '2026-11-24 21:32:27', '2026-10-29 10:48:21');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (15, 'member', 'local', 'james_th', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'เจมส์', NULL, NULL, '2026-11-27 13:49:15', '2026-11-01 11:34:59');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (16, 'member', 'line', NULL, NULL, 'U_hist_kaopun06', 'ข้าวปั้น', NULL, NULL, '2026-11-17 11:46:54', '2026-11-05 21:50:39');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (17, 'member', 'local', 'benz_cw', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'เบนซ์', NULL, NULL, '2026-11-15 18:10:06', '2026-11-09 21:39:14');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (18, 'member', 'line', NULL, NULL, 'U_hist_maprang07', 'มะปราง', NULL, NULL, '2026-11-23 12:42:01', '2026-11-13 08:09:31');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (19, 'member', 'local', 'tonkla24', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'ต้นกล้า', NULL, NULL, '2026-11-26 12:03:19', '2026-11-16 15:04:13');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (20, 'member', 'line', NULL, NULL, 'U_hist_baifern08', 'ใบเฟิร์น', NULL, NULL, '2026-11-25 10:05:34', '2026-11-19 11:00:05');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (21, 'member', 'local', 'fluke_sk', '$2b$10$/MDPIM5JaS.II9cTZ7h97eEntUTo.Rb5bab.mQe8M6xqhwKTrIRBe', NULL, 'ฟลุ๊ค', NULL, NULL, '2026-11-22 12:16:25', '2026-11-22 12:16:25');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (22, 'member', 'line', NULL, NULL, 'U_hist_june09', 'จูน', NULL, NULL, '2026-11-24 19:37:05', '2026-11-24 19:37:05');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (23, 'member', 'line', NULL, NULL, 'U_hist_poom10', 'ภูมิ', NULL, NULL, '2026-11-26 09:41:38', '2026-11-26 09:41:38');
INSERT INTO users (id, role, auth_provider, username, password_hash, line_user_id, display_name, picture_url, email, last_login_at, created_at) VALUES (24, 'member', 'local', 'testuser', '$2b$10$EoRJO8FKHlj.XlAX25Ltx.MaejA0OCnRLsFRRJRwVuqbbUCL9VRE2', NULL, 'ผู้ทดสอบระบบ (Test Member)', NULL, 'test@skinmatch.local', '2026-11-27 15:30:08', '2026-11-27 22:30:08');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (1, 'Fragrance / Parfum', 'น้ำหอมสังเคราะห์', 'sensory_irritant', 1, 'high', 'แต่งกลิ่นหอมให้ผลิตภัณฑ์ เป็นสาเหตุอันดับต้นของผื่นแพ้สัมผัสและการระคายเคืองในผิวบอบบาง', '[]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (2, 'Alcohol Denat.', 'แอลกอฮอล์ชนิดระเหยไว', 'sensory_irritant', 1, 'high', 'ช่วยให้เนื้อเซรั่มและกันแดดซึมเร็วไม่เหนอะหนะ แต่อาจทำให้ผิวแห้งตึงหรือระคายเคืองในผิวแพ้ง่าย', '[]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (3, 'Parabens (Methylparaben / Propylparaben)', 'สารกันเสียกลุ่มพาราเบน', 'preservative', 1, 'medium', 'สารกันเสียป้องกันการเติบโตของจุลินทรีย์ ผู้ที่มีประวัติแพ้พาราเบนเฉพาะจุดควรหลีกเลี่ยง', '[]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (4, 'SLS / SLES (Sodium Lauryl / Laureth Sulfate)', 'สารทำความสะอาดตระกูลซัลเฟต', 'sensory_irritant', 1, 'high', 'สารลดแรงตึงผิวที่ให้ฟองมาก อาจชะล้างน้ำมันตามธรรมชาติบนผิวจนแห้งตึงในผู้ที่ผิวแห้งหรือบอบบาง', '[]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (5, 'Essential Oils / Botanical Extracts (Tea Tree / Citrus)', 'น้ำมันหอมระเหยสกัดจากพืช', 'sensory_irritant', 1, 'medium', 'สารสกัดหอมระเหยจากพืช เช่น Tea Tree หรือเปลือกส้ม ซึ่งอาจกระตุ้นอาการระคายเคืองในผิวไวต่อแสง', '[]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (6, 'Silicones (Dimethicone / Cyclopentasiloxane)', 'ซิลิโคนเคลือบผิว', 'hydrator', 1, 'low', 'ช่วยเคลือบผิวให้นุ่มลื่นและลดการสูญเสียน้ำ แต่ผู้ที่อุดตันง่ายบางรายเลือกหลีกเลี่ยง', '["dehydration"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (7, 'Glycolic Acid (AHA)', 'กรดผลัดเซลล์ผิว AHA', 'active', 1, 'medium', 'ผลัดเซลล์ผิวชั้นนอก ลดรอยดำและความหมองคล้ำ แต่อาจแสบยุบยิบหรือเพิ่มความไวต่อแดด', '["dark_spots","dullness","wrinkles"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (8, 'Salicylic Acid (BHA)', 'กรดซาลิไซลิก BHA', 'active', 1, 'medium', 'ละลายความมันอุดตันในรูขุมขน ลดสิวอุดตัน ควรเลี่ยงในผู้ที่แพ้กลุ่มซาลิไซเลตหรือผิวลอกแห้งจัด', '["acne","pores"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (9, 'Niacinamide (Vitamin B3)', 'ไนอะซินาไมด์ (วิตามินบี 3)', 'active', 0, 'low', 'ควบคุมความมัน กระชับรูขุมขน ลดรอยดำรอยแดงจากสิว และเสริมสร้างเซราไมด์ในชั้นผิว', '["acne","pores","dark_spots","dullness","redness"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (10, 'Ceramide NP / AP / EOP', 'เซราไมด์จำเป็น 3 ชนิด', 'hydrator', 0, 'low', 'ไขมันโครงสร้างปราการผิวตามธรรมชาติ ซ่อมแซมเกราะป้องกันผิวและลดอาการผิวแห้งลอก', '["dehydration","redness"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (11, 'Centella Asiatica / Madecassoside', 'สารสกัดใบบัวบกเข้มข้น', 'soothing', 0, 'low', 'ปลอบประโลมผิวอักเสบ ลดรอยแดงจากสิว และช่วยฟื้นบำรุงผิวอย่างอ่อนโยน', '["acne","redness"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (12, 'Sodium Hyaluronate / Hyaluronic Acid', 'ไฮยาลูรอนิก แอซิด', 'hydrator', 0, 'low', 'ดึงและกักเก็บความชุ่มชื้นหลายระดับชั้นผิว ลดภาวะผิวขาดน้ำและริ้วรอยร่องตื้น', '["dehydration","wrinkles"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (13, 'Panthenol (Provitamin B5)', 'แพนทีนอล (โปรวิตามินบี 5)', 'soothing', 0, 'low', 'กักเก็บความชุ่มชื้นและบรรเทาอาการแสบแดงระคายเคือง ฟื้นฟูปราการผิวให้แข็งแรง', '["redness","dehydration"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (14, 'Thiamidol (Isobutylamido Thiazolyl Resorcinol)', 'ไทอามิดอลลดจุดด่างดำ', 'active', 0, 'low', 'สารไวท์เทนนิ่งสิทธิบัตรเฉพาะ ช่วยยับยั้งเอนไซม์สร้างเม็ดสี ลดฝ้าแดดและรอยดำฝังลึก', '["dark_spots","dullness"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (15, 'Encapsulated Retinol', 'เรตินอลชนิดห่อหุ้มโมเลกุล', 'active', 0, 'medium', 'ผลัดเซลล์ผิวและกระตุ้นคอลลาเจน ลดรอยสิว รูขุมขน และริ้วรอยแรกเริ่มช่วงกลางคืน', '["wrinkles","dark_spots","pores"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (16, 'Zinc PCA / Zinc Gluconate', 'ซิงค์ พีซีเอ คุมความมัน', 'active', 0, 'low', 'ลดการสร้างน้ำมันส่วนเกินบนผิวหน้า และช่วยยับยั้งแบคทีเรียต้นเหตุของสิวอักเสบ', '["acne","pores"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (17, 'Squalane & Palmitamide MEA', 'สควาเลนและลิพิดปลอบประโลมผิว', 'hydrator', 0, 'low', 'เลียนแบบชั้นไขมันตามธรรมชาติของผิว ลดอาการคันแห้งแดงโดยไม่อุดตันรูขุมขน', '["dehydration","redness","wrinkles"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (18, 'Allantoin & Aloe Barbadensis', 'อัลแลนโทอินและว่านหางจระเข้', 'soothing', 0, 'low', 'ปลอบประโลมผิวหลังออกแดด ลดความระคายเคืองและเติมน้ำให้ผิวสดชื่น', '["redness","dehydration"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (19, 'Zinc Oxide & Titanium Dioxide', 'สารกันแดด Physical (Mineral UV)', 'uv_filter', 0, 'low', 'สะท้อนรังสี UVA/UVB ออกจากผิว โอกาสระคายเคืองต่ำมาก เหมาะกับผิวบอบบางแพ้ง่าย', '["redness","acne","dark_spots"]');
INSERT INTO ingredients (id, name_inci, name_th, category, is_common_allergen, irritation_level, benefits_desc, good_for_concerns) VALUES (20, 'Tinosorb S / Uvinul A Plus / Mexoryl 400', 'สารกันแดดรุ่นใหม่เสถียรต่อแสงสูง', 'uv_filter', 0, 'low', 'ปกป้องรังสี Ultra-Long UVA และ UVB เต็มประสิทธิภาพ เนื้อบางเบาไม่ทิ้งคราบขาว', '["dark_spots","wrinkles","dullness"]');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (1, 'Hydrating Cleanser', 'CeraVe', 'cleanser', 'both', 220, 88, 'โลชั่นเจลไม่มีฟอง ล้างแล้วผิวนุ่มชุ่มชื้นไม่แห้งตึง', '#2F5D50', '/uploads/products/product_01.jpeg', '["dry","sensitive","normal"]', '["dehydration","redness"]', 'คลีนเซอร์ทำความสะอาดผิวหน้าและผิวกาย พัฒนาร่วมกับแพทย์ผิวหนัง ผสานเซราไมด์จำเป็น 3 ชนิดและโซเดียมไฮยาลูโรเนต เทคโนโลยี MVE ค่อยๆ ปล่อยความชุ่มชื้น ปราศจากน้ำหอมและสบู่', 'Aqua/​Water, Glycerin, Cetearyl Alcohol, PEG-40 Stearate, Stearyl Alcohol, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Glyceryl Stearate, Behentrimonium Methosulfate, Sodium Lauroyl Lactylate, Sodium Hyaluronate, Cholesterol, Phenoxyethanol, Disodium EDTA, Dipotassium Phosphate, Tocopherol, Phytosphingosine, Xanthan Gum, Cetyl Alcohol, Polysorbate 20, Ethylhexylglycerin', 'https://www.watsons.co.th/th/search?text=CeraVe%20Hydrating%20Cleanser', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (2, 'Kind To Skin Refreshing Facial Wash Gel', 'Simple', 'cleanser', 'both', 229, 150, 'เจลใสล้างหน้า 100% Soap-Free อ่อนโยนต่อผิวแพ้ง่าย', '#2F5D50', '/uploads/products/product_02.jpeg', '["sensitive","combination","normal","oily"]', '["redness","dehydration"]', 'เจลล้างหน้าสูตรปราศจากสบู่ น้ำหอม สีสังเคราะห์ แอลกอฮอล์ และพาราเบน ผสานโปรวิตามินบี 5 (Panthenol) และวิตามินอี ทำความสะอาดสิ่งสกปรกโดยไม่ทำลายสมดุลผิวในราคาประหยัด', 'Aqua, Cocamidopropyl Betaine, Propylene Glycol, Hydroxypropyl Methylcellulose, Panthenol, Sodium Chloride, Phenoxyethanol, Sodium Benzoate, Disodium EDTA, Sodium Hydroxide, Hydroxypropyl Cyclodextrin, Pantolactone, Tocopheryl Acetate, Glycerin Bio', 'https://www.konvy.com/list/?title=Simple+Refreshing+Facial+Wash', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (3, 'SA Smoothing Cleanser', 'CeraVe', 'cleanser', 'both', 495, 236, 'เจลใสฟองละเอียด ผลัดเซลล์ผิวอย่างอ่อนโยน', '#2F5D50', '/uploads/products/product_03.jpeg', '["oily","combination"]', '["acne","pores"]', 'เจลล้างหน้าสำหรับผิวหยาบกร้านและมีสิวอุดตัน ผสาน Salicylic Acid (BHA) และ PHA ช่วยผลัดเซลล์ผิวเสื่อมสภาพ คู่กับ Niacinamide และเซราไมด์ 3 ชนิด ปราศจากน้ำหอมและเม็ดสครับ', 'Aqua/​Water, Sodium Lauroyl Sarcosinate, Cocamidopropyl Hydroxysultaine, Glycerin, Niacinamide, Gluconolactone, Sodium Methyl Cocoyl Taurate, PEG-150 Pentaerythrityl Tetrastearate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Calcium Gluconate, Salicylic Acid, Sodium Benzoate, Sodium Lauroyl Lactylate, Cholesterol, Phenoxyethanol, Disodium EDTA, Tetrasodium EDTA, Hydrolyzed Hyaluronic Acid, Phytosphingosine, Xanthan Gum, Ethylhexylglycerin', 'https://www.watsons.co.th/th/search?text=CeraVe%20SA%20Smoothing%20Cleanser', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (4, 'Gentle Skin Cleanser', 'Cetaphil', 'cleanser', 'both', 229, 125, 'เนื้อเจลโลชั่นสีขาวขุ่น ล้างออกง่ายใช้ได้แม้ไม่ใช้น้ำ', '#2F5D50', '/uploads/products/product_04.jpeg', '["sensitive","dry","normal","combination"]', '["redness","dehydration"]', 'คลีนเซอร์สูตรอ่อนโยนยอดนิยมสำหรับผิวบอบบางแพ้ง่าย ผสาน Glycerin, Panthenol (B5) และ Niacinamide (B3) ช่วยคงความชุ่มชื้นและปราการผิว ปราศจากน้ำหอม พาราเบน และซัลเฟต SLS', 'Water, Glycerin, Cetearyl Alcohol, Panthenol, Niacinamide, Pantolactone, Xanthan Gum, Sodium Cocoyl Isethionate, Sodium Benzoate, Citric Acid', 'https://www.watsons.co.th/th/search?text=Cetaphil%20Gentle%20Skin%20Cleanser', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (5, 'Effaclar Purifying Foaming Gel', 'La Roche-Posay', 'cleanser', 'both', 765, 200, 'เจลใสมีฟอง ขจัดความมันส่วนเกินอย่างหมดจด', '#2F5D50', '/uploads/products/product_05.jpeg', '["oily","combination"]', '["acne","pores"]', 'เจลล้างหน้าสำหรับผิวมันมีแนวโน้มเป็นสิวง่าย ผสานน้ำแร่และ Zinc PCA ลดความมันบนใบหน้า ค่า pH 5.5 ใกล้เคียงผิว (ตามฉลากจริงมี Sodium Laureth Sulfate และน้ำหอม Parfum)', 'Water, Sodium Laureth Sulfate, Peg-8, Coco-Betaine, Hexylene Glycol, Sodium Chloride, Peg-120 Methyl Glucose Dioleate, Zinc Pca, Sodium Hydroxide, Citric Acid, Sodium Benzoate, Phenoxyethanol, Caprylyl Glycol, Parfum/​Fragrance', 'https://www.watsons.co.th/th/search?text=La%20Roche-Posay%20Effaclar%20Purifying%20Foaming%20Gel', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (6, 'Sensibio Gel Moussant', 'Bioderma', 'cleanser', 'both', 675, 200, 'ไมเซล่าเจลล้างหน้าฟองนุ่มละเอียด ไม่ระคายเคืองตา', '#2F5D50', '/uploads/products/product_06.jpeg', '["sensitive","dry","combination","normal"]', '["redness","dehydration"]', 'เจลล้างหน้าเทคโนโลยีไมเซล่าสำหรับผิวบอบบางแพ้ง่าย เสริมความชุ่มชื้นด้วย Coco-Glucoside และสิทธิบัตร D.A.F. ช่วยเพิ่มความแข็งแรงให้ผิว ปราศจากสบู่ น้ำหอม แอลกอฮอล์ และพาราเบน', 'Aqua (Water, Eau), Sodium Cocoamphoacetate, Propanediol, Sodium Lauroyl Sarcosinate, Citric Acid, Coco-Glucoside, Glyceryl Oleate, Sodium Citrate, PEG-90 Glyceryl Isostearate, Mannitol, Xylitol, Laureth-2, Rhamnose, Fructooligosaccharides, Tocopherol, Hydrogenated Palm Glycerides Citrate', 'https://www.konvy.com/list/?title=Bioderma+Sensibio+Gel+Moussant', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (7, 'B3 Acne Concentrate Serum', 'MizuMi', 'serum', 'both', 390, 13, 'เซรั่มเนื้อใสบางเบา ซึมไวไม่เหนอะหนะ', '#2F5D50', '/uploads/products/product_07.jpeg', '["oily","combination","sensitive"]', '["acne","dark_spots","pores","redness"]', 'เซรั่มลดรอยดำรอยแดงจากสิว ผสาน Vitamin B3 (Niacinamide) เข้มข้นสูงสุด 12% ร่วมกับ Zinc PCA 1%, D-Panthenol, ใบบัวบก และ Salicylic Acid อ่อนโยน ปราศจากแอลกอฮอล์ น้ำหอม พาราเบน และซิลิโคน', 'Water, Niacinamide, Butylene Glycol, Ethoxydiglycol, Dipropylene Glycol, Zinc Pca, Phenoxyethanol, Acacia Senegal Gum, Xanthan Gum, Dipotassium Glycyrrhizate, Salicylic Acid, Chlorphenesin, Disodium EDTA, Glycerin, Aloe Barbadensis Leaf Juice, Panthenol, Maltodextrin, Hamamelis Virginiana (Witch Hazel) Leaf Extract, Chamomilla Recutita (Matricaria) Flower Extract, Centella Asiatica Extract, Sodium Benzoate, Potassium Sorbate, Citric Acid', 'https://www.watsons.co.th/th/search?text=MizuMi%20B3%20Acne%20Concentrate%20Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (8, 'Madagascar Centella Ampoule', 'SKIN1004', 'serum', 'both', 450, 55, 'แอมพูลเนื้อน้ำบริสุทธิ์ บางเบาซึมซาบทันที', '#2F5D50', '/uploads/products/product_08.jpeg', '["sensitive","oily","combination","normal"]', '["redness","acne","dehydration"]', 'แอมพูลฟื้นบำรุงผิวด้วยสารสกัด Centella Asiatica จากมาดากัสการ์ สูตร Minimal Ingredients เพียง 7 ชนิด ปลอบประโลมผิวระคายเคือง ลดรอยแดงสิว ปราศจากน้ำหอม แอลกอฮอล์ พาราเบน และซิลิโคน 100%', 'Water, Glycerin, Butylene Glycol, Centella Asiatica Extract, 1,2-Hexanediol, Cellulose Gum, Ethylhexylglycerin', 'https://www.konvy.com/list/?title=SKIN1004+Madagascar+Centella+Ampoule', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (9, 'Hydrating Lotion (Gokujyun)', 'Hada Labo', 'serum', 'both', 520, 170, 'โลชั่นน้ำตบเนื้อสัมผัสนุ่มชุ่มชื้น ซึมลึกสู่ผิว', '#2F5D50', '/uploads/products/product_09.jpeg', '["dry","normal","combination"]', '["dehydration","wrinkles"]', 'น้ำตบไฮยาลูรอนต้นตำรับจากญี่ปุ่น ผสาน Hyaluronic Acid หลายขนาดโมเลกุล เติมและกักเก็บความชุ่มชื้นให้ผิวอิ่มฟู ไม่มีแอลกอฮอล์และน้ำหอม (ตามฉลากรุ่นดั้งเดิมมี Methylparaben เป็นสารกันเสีย)', 'Water, Butylene Glycol, Glycerin, Disodium Succinate, Hydrolyzed Hyaluronic Acid, Hydroxyethylcellulose, Methylparaben, Ppg-10 Methyl Glucose Ether, Sodium Acetylated Hyaluronate, Sodium Hyaluronate, Succinic Acid', 'https://www.watsons.co.th/th/search?text=Hada%20Labo%20Hydrating%20Lotion', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (10, 'Resurfacing Retinol Serum', 'CeraVe', 'serum', 'evening', 755, 30, 'เซรั่มเจลโลชั่นบางเบา สำหรับทาบำรุงตอนกลางคืน', '#2F5D50', '/uploads/products/product_10.jpeg', '["oily","combination","normal"]', '["wrinkles","dark_spots","pores"]', 'เซรั่ม Encapsulated Retinol ช่วยลดเลือนรอยสิว รูขุมขน และปรับผิวเรียบเนียน เสริมปราการผิวด้วยเซราไมด์ 3 ชนิดและ Niacinamide ปราศจากน้ำหอมและพาราเบน (มี Dimethicone และ Alcohol เล็กน้อยในตำรับ)', 'Aqua/​Water/​Eau, Propanediol, Dimethicone, Cetearyl Ethylhexanoate, Niacinamide, Ammonium Polyacryloyldimethyl Taurate, Dipotassium Glycyrrhizate, Hydrogenated Lecithin, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Cetearyl Alcohol, Behentrimonium Methosulfate, Dimethiconol, Lecithin, Sodium Citrate, Retinol, Sodium Hyaluronate, Sodium Lauroyl Lactylate, Cholesterol, Phenoxyethanol, Alcohol, Isopropyl Myristate, Caprylyl Glycol, Citric Acid, Trisodium Ethylenediamine Disuccinate, Pentylene Glycol, Phytosphingosine, Xanthan Gum, Polysorbate 20, Ethylhexylglycerin (Code F.Ll. D233672/​1)', 'https://www.watsons.co.th/th/search?text=CeraVe%20Resurfacing%20Retinol%20Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (11, 'Effaclar Ultra Concentrated Serum', 'La Roche-Posay', 'serum', 'evening', 999, 30, 'เซรั่มผลัดเซลล์ผิวเนื้อบางเบา ซึมไวไม่เหนียว', '#2F5D50', '/uploads/products/product_11.jpeg', '["oily","combination"]', '["acne","pores","dark_spots"]', 'เซรั่มเข้มข้นสำหรับผู้มีปัญหาสิวอุดตันซ้ำซากและรอยดำสิว ผสาน 3 โมเลกุลกรด Salicylic Acid (BHA), Glycolic Acid (AHA), LHA ร่วมกับ Niacinamide (ตามฉลากจริงมี Alcohol Denat. และ Parfum)', 'Aqua/​Water, Alcohol Denat, Propanediol, Glycolic Acid, Niacinamide, Dimethyl Isosorbide, Pentylene Glycol, Salicylic Acid, Sodium Hydroxide, PEG-60 Hydrogenated Castor Oil, Hydroxyethylpiperazine Ethane Sulfonic Acid, Citric Acid, PEG-30 Glyceryl Cocoate, Capryloyl Salicylic Acid, Biosaccharide Gum-1, Maltodextrin, Phytic Acid, Polyquaternium-10, Parfum/​Fragrance', 'https://www.watsons.co.th/th/search?text=Effaclar%20Ultra%20Concentrated%20Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (12, 'Spotless Brightening Booster Serum', 'Eucerin', 'serum', 'both', 1690, 30, 'เซรั่มอิมัลชันเนื้อสัมผัสนุ่มลื่น ซึมซาบไว', '#2F5D50', '/uploads/products/product_12.jpeg', '["normal","combination","dry"]', '["dark_spots","dullness"]', 'เซรั่มบำรุงลดฝ้าแดดหนาลึกและจุดด่างดำด้วยสารสำคัญ Thiamidol เอกสิทธิ์เฉพาะของยูเซอริน คู่กับ Pure Hyaluron เติมความอิ่มฟู (ตามฉลากจริงมี Alcohol Denat., Dimethicone และ Parfum)', 'Aqua, Glycerin, Alcohol Denat, Cetyl Alcohol, Dibutyl Adipate, Caprylic/​Capric Triglyceride, Dicaprylyl Carbonate, Propylheptyl Caprylate, Isobutylamido Thiazolyl Resorcinol, Sodium Hyaluronate, Tocopherol, Sodium Stearoyl Glutamate, Dimethicone, Carbomer, Phenoxyethanol, Ethylhexylglycerin, Trisodium EDTA, Sodium Hydroxide, Sodium Chloride, Parfum', 'https://www.konvy.com/list/?title=Eucerin+Spotless+Brightening+Booster+Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (13, 'Cica Soothing Moisture Gel', 'MizuMi', 'moisturizer', 'both', 518, 45, 'มอยส์เจอไรเซอร์เนื้อเจลเด้ง ซึมไวไม่ทิ้งความมัน', '#2F5D50', '/uploads/products/product_13.jpeg', '["oily","combination","sensitive"]', '["acne","redness","dehydration"]', 'เจลบำรุงผิวสำหรับผิวมันเป็นสิวง่าย ผสาน Madagascar Cica เข้มข้น 2% และสารสกัดว่านหางจระเข้บริสุทธิ์ 99.5% พร้อม Hydrolyzed Hyaluronic Acid ปราศจากแอลกอฮอล์ น้ำหอม พาราเบน และซิลิโคน', 'Water, Glycerin, Betaine, Phenoxyethanol, Saccharide Isomerate, Isononyl Isononanoate, Carbomer, Sodium Acrylate/​Sodium Acryloyldimethyl Taurate Copolymer, Isohexadecane, Potassium Hydroxide, Chlorphenesin, Disodium EDTA, Polysorbate 80, Butyrospermum Parkii (Shea)- Butter, Centella Asiatica Leaf Extract, Sorbitan Oleate, Hydrolyzed Hyaluronic Acid, Tocopheryl Acetate, Aloe Barbadensis Leaf Extract, Citric Acid, Sodium Citrate, Butylene Glycol, Alteromonas Ferment Extract, Sodium Benzoate', 'https://www.watsons.co.th/th/search?text=MizuMi%20Cica%20Soothing%20Moisture%20Gel', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (14, 'Green Tea Calming Cream', 'Ingu', 'moisturizer', 'both', 620, 50, 'ครีมเนื้อนุ่มสมดุล ชุ่มชื้นกำลังดีไม่หนักผิว', '#2F5D50', '/uploads/products/product_14.jpeg', '["combination","dry","sensitive","normal"]', '["redness","dehydration","dullness"]', 'มอยส์เจอไรเซอร์พื้นฐานจากยอดชาเขียวอินทรีย์ ผสาน Ceramide Liposome 3 ชนิด, Niacinamide 3% และ Squalane เสริมเกราะป้องกันผิว ปราศจากน้ำหอมและแอลกอฮอล์ (มี Dimethicone ช่วยลดการสูญเสียน้ำ)', 'Deionized Water, Caprylic/​Capric Triglycerides, Cetearyl Alcohol, Glyceryl Stearate, PEG-40 Stearate, Ceteareth-20, Camellia Sinensis Leaf Extract, Niacinamide, Propanediol, Squalane, Hydrogenated Lecithin, Phytosterols, Ceramide NP, Ceramide NG, Ceramide AP, Glyceryl Glucoside, Isoamyl Laurate, Saccharomyces Ferment, Lauroyl Lysine, Xylitylglucoside, Anhydroxylitol, Xylitol, Sodium Polyacrylate, Hydrolyzed Jojoba Esters, Saccharide Isomerate, Phenoxyethanol, Ethylhexylglycerin, Carrageenan, Dimethicone, Disodium EDTA, Butylated Hydroxytoluene', 'https://www.watsons.co.th/th/search?text=Ingu%20Green%20Tea%20Calming%20Cream', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (15, 'Soothing Care A.I. Cream', 'Physiogel', 'moisturizer', 'both', 776, 50, 'ครีมเข้มข้นเทคโนโลยี BioMimic ฟื้นผิวแห้งแดงคัน', '#2F5D50', '/uploads/products/product_15.jpeg', '["dry","sensitive"]', '["dehydration","redness","wrinkles"]', 'เวชสำอางบำรุงผิวแห้งและระคายเคืองแพ้ง่าย ผสาน Palmitamide MEA (PEA) และ Squalane เลียนแบบโครงสร้างไขมันผิวตามธรรมชาติ ลดอาการแห้งแดงคัน ปราศจากน้ำหอม แอลกอฮอล์ พาราเบน และซิลิโคน 100%', 'Aqua, Olea Europaea, Glycerin, Pentylene Glycol, Palm Glycerides, Olus, Hydrogenated Lecithin, Squalane, Betaine, Palmitamide Mea, Sarcosine, Acetamide Mea, Hydroxyethylcellulose, Sodium Carbomer, Carbomer, Xanthan Gum', 'https://www.konvy.com/list/?title=Physiogel+A.I.+Cream', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (16, 'Moisturising Lotion', 'CeraVe', 'moisturizer', 'both', 260, 88, 'โลชั่นเนื้อบางเบา ซึมง่ายไม่เหนียวเหนอะหนะ', '#2F5D50', '/uploads/products/product_16.jpeg', '["dry","normal","combination","sensitive"]', '["dehydration","redness"]', 'โลชั่นบำรุงผิวหน้าและผิวกาย เติมเซราไมด์จำเป็น 3 ชนิดและไฮยาลูรอนิก แอซิด กักเก็บความชุ่มชื้นยาวนาน 24 ชั่วโมง ปราศจากน้ำหอมและพาราเบน (มี Dimethicone เคลือบปกป้องปราการผิว)', 'Aqua/​Water, Glycerin, Caprylic/​Capric Triglyceride, Cetearyl Alcohol, Cetyl Alcohol, Dimethicone, Phenoxyethanol, Polysorbate 20, Behentrimonium Methosulfate, Polyglyceryl-3 Diisostearate, Sodium Lauroyl Lactylate, Ethylhexylglycerin, Potassium Phosphate, Disodium EDTA, Dipotassium Phosphate, Ceramide NP, Ceramide AP, Phytosphingosine, Cholesterol, Xanthan Gum, Carbomer, Sodium Hyaluronate, Tocopherol, Ceramide EOP', 'https://www.konvy.com/list/?title=CeraVe+Moisturising+Lotion', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (17, 'Cicaplast Baume B5+', 'La Roche-Posay', 'moisturizer', 'both', 499, 40, 'บาล์มเนื้อเข้มข้น ปลอบประโลมและปกป้องผิวอ่อนแอ', '#2F5D50', '/uploads/products/product_17.jpeg', '["dry","sensitive","normal"]', '["redness","dehydration"]', 'บาล์มกู้ผิวระคายเคืองและรอยแดงด้วย Vitamin B5 (Panthenol) เข้มข้น 5%, Madecassoside จากใบบัวบก และ Zinc Gluconate ปราศจากน้ำหอมและแอลกอฮอล์ (มี Dimethicone ในตำรับ)', 'Aqua/​Water, Hydrogenated Polyisobutene, Dimethicone, Glycerin, Butyrospermum Parkii Butter/​Shea Butter, Panthenol, Butylene Glycol, Aluminum Starch Octenylsuccinate, Propanediol, Cetyl PEG/​PPG-10/​1 Dimethicone, Trihydroxystearin, Zinc Gluconate, Madecassoside, Manganese Gluconate, Magnesium Sulfate, Disodium EDTA, Copper Gluconate, Acetylated Glycol Stearate, Polyglyceryl-4 Isostearate, Sodium Benzoate, Chlorhexidine Digluconate, Ci 77891/​Titanium Dioxide', 'https://www.watsons.co.th/th/search?text=Cicaplast%20Baume%20B5', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (18, 'Moisturising Cream', 'Cetaphil', 'moisturizer', 'both', 295, 100, 'ครีมเข้มข้นสำหรับผิวแห้งถึงแห้งมาก กักเก็บน้ำยาวนาน', '#2F5D50', '/uploads/products/product_18.jpeg', '["dry","sensitive"]', '["dehydration","redness"]', 'ครีมบำรุงผิวเนื้อเข้มข้นผสาน Sweet Almond Oil, Glycerin และวิตามินอี ช่วยฟื้นฟูปราการความชุ่มชื้นให้ผิวแห้งลอกกลับมาเนียนนุ่ม ปราศจากน้ำหอมและพาราเบน (มี Dimethicone)', 'Water, Glycerin, Petrolatum, Dicaprylyl Ether, Dimethicone, Glyceryl Stearate, Cetyl Alcohol, Prunus Amygdalus Dulcis (Sweet Almond) Oil, PEG-30 Stearate, Tocopheryl Acetate, Acrylates/​C10-30 Alkyl Acrylate Crosspolymer, Dimethiconol, Benzyl Alcohol, Phenoxyethanol, Glyceryl Acrylate/​Acrylic Acid Copolymer, Propylene Glycol, Disodium EDTA, Sodium Hydroxide', 'https://www.watsons.co.th/th/search?text=Cetaphil%20Moisturising%20Cream', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (19, 'UV Water Serum SPF50+ PA++++', 'MizuMi', 'sunscreen', 'morning', 495, 40, 'กันแดดเนื้อน้ำเซรั่ม เบาสบายผิวไม่เป็นคราบขาว', '#2F5D50', '/uploads/products/product_19.jpeg', '["sensitive","oily","combination","dry","normal"]', '["redness","acne","dark_spots"]', 'ครีมกันแดดสูตรน้ำรุ่นยอดนิยม ใช้สารกันแดด 100% Non-Chemical (Zinc Oxide & Titanium Dioxide) ลดความเสี่ยงการระคายเคืองผิวและดวงตา 5-Free ปราศจากน้ำมัน น้ำหอม แอลกอฮอล์ พาราเบน และสีสังเคราะห์', 'Water, Zinc Oxide (Micronized), Titanium Dioxide (Micronized), Isododecane, Neopentyl Glycol Diheptanoate, Butylene Glycol, Propanediol, Dioctyldodeceth-5 Lauroyl Glutamate, Alumina, Ammonium Acryloyldimethyltaurate/​VP Copolymer, Caprylhydroxamic Acid, Glyceryl Stearate, Steareth-21, Steareth-2, PEG-100 Stearate, Phenoxyethanol, Methylpropanediol, Simethicone, Methyl Gluceth-20, Triethanolamine, Carbomer, Ascorbyl Tetraisopalmitate, Dl-Alpha-Tocopheryl Acetate, Xanthan Gum, Sodium Hyaluronate, Saxifraga Sarmentosa Extract', 'https://www.watsons.co.th/th/search?text=MizuMi%20UV%20Water%20Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (20, 'UV Sun Serum SPF50+ PA++++', 'Clear Nose', 'sunscreen', 'morning', 495, 80, 'กันแดดบูสต์ผิวเนื้อเซรั่มไฮบริด บางเบาไม่อุดตัน', '#2F5D50', '/uploads/products/product_20.jpeg', '["oily","combination","normal"]', '["acne","pores","dark_spots"]', 'กันแดดเนื้อเซรั่มคุ้มค่าราคาประหยัด ผสาน Hybrid UV Filters ร่วมกับ Niacinamide, Allantoin และใบบัวบก ปราศจากแอลกอฮอล์และน้ำหอมสังเคราะห์ (มีซิลิโคนและสารสกัดพืชธรรมชาติ เช่น Tea Tree)', 'Aqua (Water), Cyclopentasiloxane, Ethylhexyl Salicylate, Octocrylene, Butyl Methoxydibenzoylmethane, Propylene Glycol, Cetyl Alcohol, C12-15 Alkyl Benzoate, Silica, Titanium Dioxide, Zinc Oxide, Dicaprylyl Carbonate, VP/​Hexadecene Copolymer, Glyceryl Stearate, PEG-100 Stearate, Phenoxyethanol, Ethylhexyl Triazone, Polyacrylamide, Chlorphenesin, Niacinamide, C13-14 Isoparaffin, Cetearyl Olivate, Cetearyl Alcohol, Sorbitan Olivate, Acacia Senegal Gum, Potassium Cetyl Phosphate, Tocopheryl Acetate, Disodium EDTA, Xanthan Gum, Coco-Glucoside, Ethylhexylglycerin, Laureth-7, Glycerin, Butylene Glycol, Allantoin, Bisabolol, Aloe Barbadensis Leaf Juice, Salix Nigra (Willow) Bark Extract, Hamamelis Virginiana (Witch Hazel) Leaf Extract, Camellia Sinensis Leaf Extract, Betaine, Palmaria Palmata Extract, Tocopherol, Centella Asiatica Extract, Methicone, 1,2-Hexanediol, Terminalia Ferdinandiana Fruit Extract, Vitis Vinifera (Grape) Seed Extract, Sodium Benzoate, Potassium Sorbate, Calendula Officinalis Flower Extract, Polyglutamic Acid, Melaleuca Alternifolia (Tea Tree) Leaf Extract, Saccharide Isomerate, Geranium Robertianum Extract, Scutellaria Baicalensis Root Extract, Houttuynia Cordata Extract, Citrus Reticulata (Tangerine) Peel Extract, Centaurea Cyanus Flower Extract, Aspalathus Linearis Extract', 'https://www.watsons.co.th/th/search?text=Clear%20Nose%20UV%20Sun%20Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (21, 'Madagascar Centella Hyalu-Cica Water-Fit Sun Serum SPF50+ PA++++', 'SKIN1004', 'sunscreen', 'morning', 450, 50, 'กันแดดเนื้อเซรั่มชุ่มชื้นดุจมอยส์เจอไรเซอร์ ไม่วอกไม่ขุย', '#2F5D50', '/uploads/products/product_21.jpeg', '["dry","combination","sensitive","normal"]', '["dehydration","redness","dark_spots","dullness"]', 'กันแดด Chemical รุ่นใหม่เสถียรสูง ผสานสูตรเฉพาะ Hyalu-Cica (ไฮยาลูรอนิก + ใบบัวบก) และ Niacinamide ไม่แสบตา ปราศจากน้ำหอม แอลกอฮอล์ และพาราเบน', 'Purified Water, Dibutyl Adipate, Propanediol, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Polymethylsilsesquioxane, Ethylhexyl Triazone, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol, Niacinamide, Coco- Caprylate/​Caprate, Caprylyl Methicone, Diethylhexyl Butamido Triazone, Glycerin, 1.2-Hexanediol, Butylene Glycol, Centella Asiatica Extract', 'https://www.konvy.com/list/?title=SKIN1004+Hyalu-Cica+Water-Fit+Sun+Serum', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (22, 'Anthelios UVMune 400 Invisible Fluid SPF50+ PA++++', 'La Roche-Posay', 'sunscreen', 'morning', 1250, 50, 'ฟลูอิดเนื้อน้ำบางเบา กันน้ำกันเหงื่อสำหรับออกแดดจัด', '#2F5D50', '/uploads/products/product_22.jpeg', '["oily","combination","normal"]', '["dark_spots","wrinkles","dullness"]', 'กันแดดเทคโนโลยี Mexoryl 400 ปกป้องรังสี Ultra-Long UVA ต้นเหตุฝ้ากระและริ้วรอยลึก (ตามฉลากจริงมี Alcohol Denat. เพื่อช่วยให้เนื้อเซ็ตตัวไว และมีน้ำหอมในรุ่นมีกลิ่น)', 'Aqua/​Water/​Eau, Alcohol Denat, Triethyl Citrate, Diisopropyl Sebacate, Silica, Ethylhexyl Salicylate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Ethylhexyl Triazone, Butyl Methoxydibenzoylmethane, Glycerin, Propanediol, C12-22 Alkyl Acrylate/​Hydroxyethylacrylate Copolymer, Methoxypropylamino Cyclohexenylidene Ethoxyethylcyanoacetate, Perlite, Tocopherol, Caprylic/​Capric Triglyceride, Acrylates/​C10-30 Alkyl Acrylate Crosspolymer, Caprylyl Glycol, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Drometrizole Trisiloxane, Hydroxyethylcellulose, Terephthalylidene Dicamphor Sulfonic Acid, Triethanolamine, Trisodium Ethylenediamine Disuccinate, Parfum/​Fragrance', 'https://www.watsons.co.th/th/search?text=Anthelios%20UVMune%20400%20Invisible%20Fluid', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (23, 'Royal Hya Water Sunscreen SPF50+ PA++++', 'Her Hyness', 'sunscreen', 'morning', 690, 30, 'กันแดดเนื้อน้ำคลีนบิวตี้ เบาสบายผิวเหมือนไม่ได้ทากันแดด', '#2F5D50', '/uploads/products/product_23.jpeg', '["sensitive","dry","combination","oily","normal"]', '["redness","dehydration","dark_spots"]', 'กันแดดสูตรน้ำแบรนด์ไทยสาย Clean Beauty ผสาน Organic & Mineral UV Filters เข้ากับ Niacinamide, Royal Jelly และ Sodium Hyaluronate ปราศจากแอลกอฮอล์ น้ำหอม พาราเบน และซิลิโคนอุดตันผิว', 'Aqua (Water), Butyl Methoxydibenzoylmethane, Octocrylene, Titanium Dioxide, Ethylhexyl Salicylate, Zinc Oxide, Glycine Soja Phytoplacenta Extract, Glycerin, Phospholipids, Glycereth-26, Aluminium Hydroxide, Hydroxyethyl Urea, Niacinamide, Royal Jelly, Potassium Olivoyl Pca, Galactoarabinan, Sodium Hyaluronate, Phenoxyethanol, Ethylhexylglycerin', 'https://www.watsons.co.th/th/search?text=Her%20Hyness%20Water%20Sunscreen', '2026-11-20 14:41:51');
INSERT INTO products (id, name, brand, step_category, usage_time, price, volume_ml, texture, accent_color, image_url, suitable_skin_types, target_concerns, description, full_inci, external_url, created_at) VALUES (24, 'Sun Dry Touch Acne Oil Control Face SPF50+ PA++++', 'Eucerin', 'sunscreen', 'morning', 999, 50, 'เจลครีมเนื้อแมตต์ แห้งซึมไว คุมมันยาวนาน', '#2F5D50', '/uploads/products/product_24.jpeg', '["oily","combination"]', '["acne","pores","dark_spots"]', 'กันแดดเนื้อดรายทัชสำหรับผิวมันเป็นสิวง่าย ช่วยดูดซับความมันส่วนเกินบนใบหน้า ไม่อุดตันรูขุมขน ปราศจากน้ำหอมและพาราเบน (ตามฉลากจริงมี Alcohol Denat. และซิลิโคนเนื้อเบา)', 'Aqua, Polymethylsilsesquioxane, Alcohol Denat, Homosalate, Butyl Methoxydibenzoylmethane, Ethylhexyl Salicylate, Octocrylene, Tapioca Starch, Cyclomethicone, Phenylbenzimidazole Sulfonic Acid, Behenyl Alcohol, Cetearyl Alcohol, Methylpropanediol, Silica Dimethyl Silylate, Glycerin, Sodium Stearoyl Glutamate, Acrylates/​C10-30 Alkyl Acrylate Crosspolymer, Sodium Carbomer, Xanthan Gum, Phenoxyethanol, Ethylhexylglycerin, Trisodium EDTA, Sodium Chloride', 'https://www.watsons.co.th/th/search?text=Eucerin%20Sun%20Dry%20Touch', '2026-11-20 14:41:51');
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (1, 1, 10, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (2, 1, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (3, 2, 13, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (4, 3, 8, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (5, 3, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (6, 3, 10, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (7, 3, 12, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (8, 4, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (9, 4, 13, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (10, 5, 16, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (11, 5, 4, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (12, 5, 1, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (13, 6, 18, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (14, 7, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (15, 7, 16, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (16, 7, 11, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (17, 7, 13, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (18, 7, 8, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (19, 8, 11, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (20, 9, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (21, 9, 3, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (22, 10, 15, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (23, 10, 10, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (24, 10, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (25, 10, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (26, 11, 8, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (27, 11, 7, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (28, 11, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (29, 11, 2, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (30, 11, 1, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (31, 12, 14, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (32, 12, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (33, 12, 2, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (34, 12, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (35, 12, 1, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (36, 13, 11, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (37, 13, 18, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (38, 13, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (39, 14, 10, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (40, 14, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (41, 14, 17, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (42, 14, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (43, 15, 17, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (44, 16, 10, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (45, 16, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (46, 16, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (47, 17, 13, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (48, 17, 11, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (49, 17, 16, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (50, 17, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (51, 18, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (52, 19, 19, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (53, 19, 12, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (54, 20, 20, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (55, 20, 19, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (56, 20, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (57, 20, 11, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (58, 20, 6, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (59, 20, 5, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (60, 21, 20, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (61, 21, 11, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (62, 21, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (63, 22, 20, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (64, 22, 2, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (65, 22, 1, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (66, 23, 19, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (67, 23, 9, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (68, 23, 12, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (69, 24, 20, 1);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (70, 24, 2, 0);
INSERT INTO product_ingredients (id, product_id, ingredient_id, is_key_active) VALUES (71, 24, 6, 0);
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (1, 2, 'oily', '["acne","redness","pores"]', 1600, 550, '2026-11-20 14:41:51');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (2, 3, 'dry', '["dehydration","redness"]', 1800, 650, '2026-11-20 14:41:51');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (3, 4, 'oily', '["acne","redness"]', 1500, 500, '2026-11-20 16:20:31');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (4, 6, 'sensitive', '["redness","barrier"]', 1500, 500, '2026-09-28 15:47:05');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (5, 7, 'oily', '["acne","pores"]', 1200, 400, '2026-10-02 23:52:27');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (6, 8, 'combination', '["dark_spots","dullness"]', 1800, 600, '2026-10-06 14:09:25');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (7, 9, 'oily', '["acne","oiliness"]', 1000, 350, '2026-10-10 20:46:04');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (8, 10, 'dry', '["dehydration","barrier"]', 2000, 650, '2026-10-14 11:37:51');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (9, 11, 'normal', '["dullness","pores"]', 1400, 450, '2026-10-17 08:39:45');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (10, 12, 'sensitive', '["acne","redness"]', 1600, 500, '2026-10-21 08:35:41');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (11, 13, 'combination', '["pores","oiliness"]', 1300, 450, '2026-10-25 09:05:51');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (12, 14, 'dry', '["dehydration","redness"]', 1900, 600, '2026-10-29 10:48:21');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (13, 15, 'oily', '["acne","dark_spots"]', 1500, 500, '2026-11-01 11:34:59');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (14, 16, 'sensitive', '["barrier","redness"]', 1700, 550, '2026-11-05 21:50:39');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (15, 17, 'normal', '["dullness","dehydration"]', 1500, 500, '2026-11-09 21:39:14');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (16, 18, 'combination', '["acne","dark_spots"]', 1600, 500, '2026-11-13 08:09:31');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (17, 19, 'oily', '["oiliness","pores"]', 1100, 380, '2026-11-16 15:04:13');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (18, 20, 'sensitive', '["redness","dehydration"]', 2100, 700, '2026-11-19 11:00:05');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (19, 21, 'combination', '["acne","pores"]', 1400, 450, '2026-11-22 12:16:25');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (20, 22, 'dry', '["barrier","dehydration"]', 1800, 600, '2026-11-24 19:37:05');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (21, 23, 'oily', '["acne","oiliness"]', 1300, 420, '2026-11-26 09:41:38');
INSERT INTO skin_profiles (id, user_id, skin_type, concerns_json, budget_total, budget_per_item, updated_at) VALUES (22, 24, 'sensitive', '["acne","redness","barrier"]', 1500, 500, '2026-11-27 22:30:08');
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (1, 2, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (2, 2, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (3, 3, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (4, 3, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (5, 3, 7);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (6, 4, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (7, 4, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (8, 6, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (9, 6, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (10, 6, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (11, 7, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (12, 7, 6);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (13, 8, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (14, 8, 3);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (15, 9, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (16, 9, 5);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (17, 10, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (18, 10, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (19, 10, 7);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (20, 11, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (21, 12, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (22, 12, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (23, 12, 5);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (24, 13, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (25, 14, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (26, 14, 3);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (27, 14, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (28, 15, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (29, 15, 6);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (30, 16, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (31, 16, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (32, 16, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (33, 16, 5);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (34, 17, 3);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (35, 18, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (36, 18, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (37, 19, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (38, 19, 5);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (39, 20, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (40, 20, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (41, 20, 3);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (42, 21, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (43, 21, 8);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (44, 22, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (45, 22, 4);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (46, 23, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (47, 23, 2);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (48, 24, 1);
INSERT INTO user_allergens (id, user_id, ingredient_id) VALUES (49, 24, 2);
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (1, 4, 16, 'routine_am', '2026-11-20 14:54:29');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (2, 4, 2, 'routine_am', '2026-11-20 16:20:38');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (3, 9, 14, 'wishlist', '2026-10-19 11:49:06');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (4, 11, 16, 'routine_am', '2026-11-14 14:46:34');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (5, 14, 3, 'wishlist', '2026-10-30 23:18:12');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (6, 16, 23, 'wishlist', '2026-11-06 09:10:50');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (7, 8, 14, 'routine_pm', '2026-10-19 23:28:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (8, 7, 12, 'wishlist', '2026-10-20 14:07:13');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (9, 11, 15, 'routine_am', '2026-10-26 15:04:48');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (10, 7, 13, 'routine_pm', '2026-10-03 12:47:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (11, 7, 9, 'wishlist', '2026-10-04 18:14:38');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (12, 15, 21, 'routine_am', '2026-11-22 09:29:33');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (13, 13, 17, 'routine_am', '2026-10-25 12:46:22');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (14, 15, 15, 'routine_pm', '2026-11-08 10:36:17');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (15, 6, 15, 'wishlist', '2026-10-25 17:22:48');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (16, 10, 3, 'routine_pm', '2026-10-23 22:34:21');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (17, 13, 2, 'routine_pm', '2026-11-13 23:46:28');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (18, 11, 11, 'wishlist', '2026-10-28 19:32:32');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (19, 6, 9, 'routine_am', '2026-10-07 14:38:58');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (20, 8, 24, 'routine_am', '2026-10-10 17:24:19');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (21, 8, 21, 'routine_pm', '2026-10-13 18:18:56');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (22, 7, 23, 'routine_am', '2026-11-16 10:28:55');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (23, 10, 2, 'routine_pm', '2026-10-20 15:24:12');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (24, 9, 7, 'routine_pm', '2026-10-16 19:41:09');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (25, 8, 21, 'routine_am', '2026-10-18 13:04:00');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (26, 12, 7, 'routine_am', '2026-10-24 22:51:19');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (27, 8, 14, 'wishlist', '2026-11-02 20:02:32');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (28, 7, 16, 'wishlist', '2026-11-16 21:11:39');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (29, 12, 6, 'routine_pm', '2026-11-06 16:57:31');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (30, 7, 1, 'routine_am', '2026-10-23 10:40:14');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (31, 7, 9, 'wishlist', '2026-10-19 14:16:13');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (32, 6, 18, 'routine_pm', '2026-10-18 15:06:18');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (33, 11, 13, 'wishlist', '2026-11-08 08:42:32');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (34, 15, 7, 'routine_pm', '2026-11-26 20:03:25');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (35, 8, 5, 'wishlist', '2026-10-18 13:16:47');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (36, 6, 13, 'routine_am', '2026-10-08 19:00:04');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (37, 1, 3, 'routine_pm', '2026-11-27 22:15:25');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (38, 24, 1, 'routine_am', '2026-11-27 22:30:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (39, 24, 19, 'routine_am', '2026-11-27 22:30:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (40, 24, 7, 'routine_pm', '2026-11-27 22:30:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (41, 24, 13, 'routine_pm', '2026-11-27 22:30:08');
INSERT INTO saved_items (id, user_id, product_id, list_type, created_at) VALUES (42, 24, 7, 'wishlist', '2026-11-27 22:30:08');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (1, 2, 7, 5, 'ผิวมัน • แพ้น้ำหอมและแอลกอฮอล์', 'ระบบกรองตัวนี้มาให้เพราะไม่มีน้ำหอมและแอลกอฮอล์ ใช้ต่อเนื่อง 2 สัปดาห์รอยแดงสิวจางลงชัดมาก ไม่เหนียวหน้าเลย', '2026-11-20 14:41:51');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (2, 2, 19, 5, 'ผิวมัน • เป็นสิวง่าย', 'กันแดด Physical ที่เนื้อเบาเหมือนทาเซรั่ม ไม่แสบตา ไม่อุดตันรูขุมขน ทาก่อนแต่งหน้าไม่เป็นขุย', '2026-11-20 14:41:51');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (3, 3, 1, 5, 'ผิวแห้ง • แพ้ง่าย', 'ล้างสะอาดแต่ผิวยังนุ่มชุ่มชื้น ไม่ตึงเอี๊ยดหลังล้างเหมือนเจลล้างหน้าที่มีซัลเฟต', '2026-11-20 14:41:51');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (4, 3, 14, 5, 'ผิวแห้งระคายเคือง', 'ชอบที่มีฉลาก INCI ครบทุกตัวให้อ่านก่อนตัดสินใจ เนื้อครีมซึมดีมาก ตื่นมาผิวไม่ลอกขุย', '2026-11-20 14:41:51');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (5, 6, 1, 5, 'ผิวแพ้ง่าย', 'ล้างหน้าแล้วผิวไม่แห้งตึงเลย ใช้เช้าเย็นมาเกือบเดือนผื่นแดงลดลงชัดมาก', '2026-09-30 10:03:08');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (6, 6, 2, 5, 'ผิวแพ้ง่าย', 'เจลใสไม่มีกลิ่น ไม่มีแอลกอฮอล์ อ่อนโยนมาก ราคาน่ารักใช้หมดไป 2 หลอดแล้ว', '2026-10-03 21:45:41');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (7, 6, 3, 4, 'ผิวแพ้ง่าย', 'ช่วยเรื่องสิวผดกับรูขุมขนดีครับ แต่ถ้าผิวแห้งแนะนำใช้แค่ตอนเย็นพอ', '2026-10-07 18:32:35');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (8, 6, 4, 5, 'ผิวแพ้ง่าย', 'ช่วงผิวพังแพ้สกินแคร์กลับมาซบตัวนี้ตลอด อ่อนโยนสุดๆ ไม่แสบหน้าเลย', '2026-10-11 15:49:58');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (9, 7, 5, 4, 'ผิวมัน', 'คุมมันได้ดีมาก ล้างความมันช่วงทีโซนสะอาดดีครับ ไม่ค่อยอุดตันเพิ่ม', '2026-10-13 20:24:42');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (10, 7, 6, 5, 'ผิวมัน', 'ผิวแพ้ง่ายใช้ได้สบาย ล้างแล้วหน้านุ่มชุ่มชื้น ชอบตรงที่ไม่มีน้ำหอม', '2026-10-16 11:18:28');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (11, 9, 7, 5, 'ผิวมัน', 'รอยสิวจางไวขึ้นใน 2 สัปดาห์ ซึมไวไม่เหนอะหนะ ทาก่อนกันแดดไม่เป็นขุย', '2026-10-19 19:40:50');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (12, 7, 8, 5, 'ผิวมัน', 'เนื้อบางเบาเหมือนน้ำเปล่าเลย ช่วยปลอบประโลมผิวตอนโดนแดดจัดๆ ดีมาก', '2026-10-22 13:44:42');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (13, 13, 9, 4, 'ผิวผสม', 'ตบเบาๆ แล้วผิวอิ่มน้ำขึ้นทันที ใช้คู่กับมอยส์เจอร์ไรเซอร์คือเอาอยู่ทั้งวัน', '2026-10-25 10:52:44');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (14, 12, 10, 4, 'ผิวแพ้ง่าย', 'เริ่มใช้อาทิตย์ละ 2-3 คืน ผิวเรียบเนียนขึ้นเยอะครับ ไม่ค่อยระคายเคือง', '2026-10-28 09:17:41');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (15, 11, 11, 5, 'ผิวธรรมดา', 'เนื้อเซรั่มซึมเร็วมาก ไม่มันเยิ้ม ช่วยให้ผิวดูใสขึ้นแบบไม่กัดผิว', '2026-10-30 22:13:46');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (16, 9, 12, 4, 'ผิวมัน', 'ลดรอยดำจากสิวได้ดีเลยครับ แต่ต้องทาครีมกันแดดควบคู่ทุกเช้า', '2026-11-02 20:13:25');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (17, 15, 13, 5, 'ผิวมัน', 'มอยส์เจอร์ไรเซอร์ตัวโปรด ซึมง่ายไม่หนักหน้า ใช้ได้ทั้งกลางวันและกลางคืน', '2026-11-04 15:08:09');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (18, 12, 14, 5, 'ผิวแพ้ง่าย', 'กู้เกราะป้องกันผิวดีมาก หน้าไม่ลอกเป็นขุยแล้วครับ คุ้มค่ากับปริมาณ', '2026-11-06 08:53:20');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (19, 11, 15, 4, 'ผิวธรรมดา', 'เนื้อเจลเย็นสบายผิวมาก เหมาะกับอากาศร้อนบ้านเรา ทาแล้วแต่งหน้าต่อได้ง่าย', '2026-11-08 19:01:08');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (20, 17, 16, 3, 'ผิวธรรมดา', 'ให้ความชุ่มชื้นดีครับ แต่สำหรับผิวมันมากอาจรู้สึกหนักนิดหน่อยช่วงบ่าย', '2026-11-10 13:50:52');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (21, 6, 17, 5, 'ผิวแพ้ง่าย', 'โบกตอนกลางคืนตื่นมาหน้านุ่มฟูมาก ไม่มีน้ำหอมไม่แสบผิวเลย', '2026-11-12 09:20:29');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (22, 15, 18, 4, 'ผิวมัน', 'ช่วยลดอาการคันยุบยิบตอนอากาศเปลี่ยนได้ดี หลอดเดียวใช้ได้นานมาก', '2026-11-14 22:24:07');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (23, 7, 19, 5, 'ผิวมัน', 'กันแดดเนื้อเบามาก ไม่วอกไม่ลอย ไม่แสบตาเลย ใช้หมดหลายหลอดแล้ว', '2026-11-16 21:02:47');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (24, 10, 20, 5, 'ผิวแห้ง', 'ทาแล้วเซ็ตตัวไว ไม่เป็นคราบขาว คุมมันระหว่างวันโอเคเลยครับ', '2026-11-18 15:26:33');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (25, 11, 21, 4, 'ผิวธรรมดา', 'กันแดดสูตรอ่อนโยน ไม่อุดตันสิวเพิ่ม ชอบที่ล้างออกง่ายด้วยคลีนเซอร์ทั่วไป', '2026-11-20 16:17:59');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (26, 16, 22, 5, 'ผิวแพ้ง่าย', 'ไม่เหนียวเหนอะหนะ ทาซ้ำระหว่างวันได้สบาย เหมาะกับคนผิวแพ้ง่ายจริงๆ', '2026-11-21 20:32:40');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (27, 21, 23, 4, 'ผิวผสม', 'เนื้อเอสเซนส์เกลี่ยง่ายมาก ผิวดูโกลว์กำลังดี ไม่มันเกินไป', '2026-11-23 22:33:51');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (28, 6, 24, 3, 'ผิวแพ้ง่าย', 'กันแดดได้ดีครับแต่ต้องรอเซ็ตตัวสักนาทีก่อนลงแป้ง ไม่งั้นอาจเป็นขุยนิดหน่อย', '2026-11-24 20:26:53');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (29, 16, 7, 5, 'ผิวแพ้ง่าย', 'ซื้อซ้ำขวดที่ 3 แล้วครับ สิวอักเสบยุบไว รอยแดงจางลงเห็นได้ชัด', '2026-11-25 17:51:40');
INSERT INTO reviews (id, user_id, product_id, rating, skin_type_tag, comment, created_at) VALUES (30, 16, 19, 5, 'ผิวแพ้ง่าย', 'ระบบแนะนำตัวนี้มาเพราะเราแพ้แอลกอฮอล์ ลองใช้แล้วรอดจริง ไม่แพ้เลย!', '2026-11-27 09:44:26');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (1, 1, 'admin', '@admin', '2026-11-20 14:41:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (2, 2, 'line', 'U_demo_member_pimchanok', '2026-11-20 14:41:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (3, 3, 'line', 'U_demo_member_napat', '2026-11-20 14:41:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (4, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:43:28');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (5, 1, 'admin', '@admin', '2026-11-20 07:44:12');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (6, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:44:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (7, 1, 'admin', '@admin', '2026-11-20 07:45:13');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (8, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:46:31');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (9, 1, 'admin', '@admin', '2026-11-20 07:47:12');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (10, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:50:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (11, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:54:23');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (12, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 07:58:37');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (13, 5, 'local', '@fern2269', '2026-11-20 09:14:46');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (14, 5, 'local', '@fern2269', '2026-11-20 09:15:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (15, 1, 'admin', '@admin', '2026-11-20 09:17:19');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (16, 1, 'admin', '@admin', '2026-11-20 09:18:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (17, 4, 'line', 'Uf139d239e4a1d51d71a449cd21164ed8', '2026-11-20 09:19:39');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (18, 1, 'admin', '@admin', '2026-11-27 14:28:56');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (19, 1, 'admin', '@admin', '2026-11-27 14:53:22');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (20, 6, 'line', 'U_hist_praewa01', '2026-09-28 15:47:05');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (21, 7, 'local', '@karn_sk', '2026-10-02 23:52:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (22, 8, 'line', 'U_hist_mint02', '2026-10-06 14:09:25');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (23, 9, 'local', '@thanakorn99', '2026-10-10 20:46:04');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (24, 10, 'line', 'U_hist_ingfah03', '2026-10-14 11:37:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (25, 11, 'local', '@pond_dev', '2026-10-17 08:39:45');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (26, 12, 'line', 'U_hist_ploysai04', '2026-10-21 08:35:41');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (27, 13, 'local', '@boss_pt', '2026-10-25 09:05:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (28, 14, 'line', 'U_hist_namwan05', '2026-10-29 10:48:21');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (29, 15, 'local', '@james_th', '2026-11-01 11:34:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (30, 16, 'line', 'U_hist_kaopun06', '2026-11-05 21:50:39');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (31, 17, 'local', '@benz_cw', '2026-11-09 21:39:14');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (32, 18, 'line', 'U_hist_maprang07', '2026-11-13 08:09:31');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (33, 19, 'local', '@tonkla24', '2026-11-16 15:04:13');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (34, 20, 'line', 'U_hist_baifern08', '2026-11-19 11:00:05');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (35, 21, 'local', '@fluke_sk', '2026-11-22 12:16:25');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (36, 22, 'line', 'U_hist_june09', '2026-11-24 19:37:05');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (37, 23, 'line', 'U_hist_poom10', '2026-11-26 09:41:38');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (38, 6, 'line', 'U_hist_praewa01', '2026-09-29 10:22:55');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (39, 6, 'line', 'U_hist_praewa01', '2026-09-29 14:24:04');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (40, 6, 'line', 'U_hist_praewa01', '2026-09-29 09:20:10');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (41, 6, 'line', 'U_hist_praewa01', '2026-09-30 13:34:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (42, 6, 'line', 'U_hist_praewa01', '2026-10-01 08:48:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (43, 6, 'line', 'U_hist_praewa01', '2026-10-01 12:35:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (44, 6, 'line', 'U_hist_praewa01', '2026-10-01 20:57:33');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (45, 6, 'line', 'U_hist_praewa01', '2026-10-02 11:40:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (46, 6, 'line', 'U_hist_praewa01', '2026-10-02 14:29:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (47, 6, 'line', 'U_hist_praewa01', '2026-10-02 10:12:08');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (48, 1, 'admin', '@admin', '2026-10-03 12:40:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (49, 7, 'local', '@karn_sk', '2026-10-03 09:43:44');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (50, 6, 'line', 'U_hist_praewa01', '2026-10-04 17:52:39');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (51, 7, 'local', '@karn_sk', '2026-10-04 12:59:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (52, 7, 'local', '@karn_sk', '2026-10-04 12:29:09');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (53, 6, 'line', 'U_hist_praewa01', '2026-10-05 08:41:53');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (54, 6, 'line', 'U_hist_praewa01', '2026-10-05 13:35:14');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (55, 1, 'admin', '@admin', '2026-10-05 19:10:49');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (56, 6, 'line', 'U_hist_praewa01', '2026-10-06 14:54:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (57, 8, 'line', 'U_hist_mint02', '2026-10-06 22:46:51');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (58, 8, 'line', 'U_hist_mint02', '2026-10-06 15:17:35');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (59, 6, 'line', 'U_hist_praewa01', '2026-10-07 17:42:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (60, 1, 'admin', '@admin', '2026-10-07 10:29:10');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (61, 7, 'local', '@karn_sk', '2026-10-08 23:20:11');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (62, 8, 'line', 'U_hist_mint02', '2026-10-09 23:28:58');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (63, 8, 'line', 'U_hist_mint02', '2026-10-09 23:41:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (64, 9, 'local', '@thanakorn99', '2026-10-10 11:23:41');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (65, 1, 'admin', '@admin', '2026-10-10 21:24:23');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (66, 8, 'line', 'U_hist_mint02', '2026-10-10 10:43:21');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (67, 6, 'line', 'U_hist_praewa01', '2026-10-11 09:11:07');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (68, 6, 'line', 'U_hist_praewa01', '2026-10-12 23:21:01');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (69, 6, 'line', 'U_hist_praewa01', '2026-10-13 15:19:38');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (70, 9, 'local', '@thanakorn99', '2026-10-13 19:17:24');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (71, 9, 'local', '@thanakorn99', '2026-10-13 18:34:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (72, 10, 'line', 'U_hist_ingfah03', '2026-10-14 19:33:49');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (73, 6, 'line', 'U_hist_praewa01', '2026-10-14 21:35:26');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (74, 8, 'line', 'U_hist_mint02', '2026-10-15 08:07:20');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (75, 6, 'line', 'U_hist_praewa01', '2026-10-15 20:21:10');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (76, 1, 'admin', '@admin', '2026-10-16 23:21:16');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (77, 1, 'admin', '@admin', '2026-10-16 11:13:13');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (78, 1, 'admin', '@admin', '2026-10-17 08:27:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (79, 7, 'local', '@karn_sk', '2026-10-18 22:00:18');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (80, 8, 'line', 'U_hist_mint02', '2026-10-18 22:51:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (81, 7, 'local', '@karn_sk', '2026-10-19 19:52:18');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (82, 1, 'admin', '@admin', '2026-10-19 11:40:33');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (83, 1, 'admin', '@admin', '2026-10-20 20:43:55');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (84, 9, 'local', '@thanakorn99', '2026-10-20 15:12:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (85, 11, 'local', '@pond_dev', '2026-10-21 10:33:48');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (86, 10, 'line', 'U_hist_ingfah03', '2026-10-22 18:59:49');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (87, 1, 'admin', '@admin', '2026-10-22 15:09:05');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (88, 1, 'admin', '@admin', '2026-10-22 17:25:53');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (89, 12, 'line', 'U_hist_ploysai04', '2026-10-23 19:10:52');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (90, 10, 'line', 'U_hist_ingfah03', '2026-10-23 14:38:31');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (91, 8, 'line', 'U_hist_mint02', '2026-10-24 11:33:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (92, 13, 'local', '@boss_pt', '2026-10-25 19:46:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (93, 8, 'line', 'U_hist_mint02', '2026-10-25 15:52:03');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (94, 1, 'admin', '@admin', '2026-10-25 20:49:19');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (95, 1, 'admin', '@admin', '2026-10-26 10:16:52');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (96, 6, 'line', 'U_hist_praewa01', '2026-10-27 08:22:37');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (97, 9, 'local', '@thanakorn99', '2026-10-27 10:22:55');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (98, 10, 'line', 'U_hist_ingfah03', '2026-10-27 14:07:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (99, 9, 'local', '@thanakorn99', '2026-10-28 18:37:55');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (100, 1, 'admin', '@admin', '2026-10-28 09:51:17');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (101, 1, 'admin', '@admin', '2026-10-29 22:57:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (102, 11, 'local', '@pond_dev', '2026-10-30 19:32:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (103, 10, 'line', 'U_hist_ingfah03', '2026-10-30 23:04:07');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (104, 10, 'line', 'U_hist_ingfah03', '2026-10-31 09:42:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (105, 6, 'line', 'U_hist_praewa01', '2026-10-31 12:27:35');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (106, 1, 'admin', '@admin', '2026-10-31 14:23:57');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (107, 8, 'line', 'U_hist_mint02', '2026-11-01 22:56:11');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (108, 13, 'local', '@boss_pt', '2026-11-01 12:22:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (109, 1, 'admin', '@admin', '2026-11-02 09:39:42');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (110, 8, 'line', 'U_hist_mint02', '2026-11-03 22:04:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (111, 13, 'local', '@boss_pt', '2026-11-03 08:00:14');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (112, 1, 'admin', '@admin', '2026-11-03 12:39:46');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (113, 13, 'local', '@boss_pt', '2026-11-03 18:33:21');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (114, 12, 'line', 'U_hist_ploysai04', '2026-11-04 22:35:15');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (115, 1, 'admin', '@admin', '2026-11-04 09:40:35');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (116, 14, 'line', 'U_hist_namwan05', '2026-11-05 16:20:31');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (117, 6, 'line', 'U_hist_praewa01', '2026-11-05 14:19:26');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (118, 12, 'line', 'U_hist_ploysai04', '2026-11-05 18:37:20');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (119, 6, 'line', 'U_hist_praewa01', '2026-11-06 09:42:57');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (120, 8, 'line', 'U_hist_mint02', '2026-11-06 16:42:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (121, 9, 'local', '@thanakorn99', '2026-11-07 22:56:23');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (122, 15, 'local', '@james_th', '2026-11-08 23:38:08');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (123, 6, 'line', 'U_hist_praewa01', '2026-11-08 16:02:38');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (124, 7, 'local', '@karn_sk', '2026-11-08 16:30:21');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (125, 1, 'admin', '@admin', '2026-11-09 20:56:00');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (126, 10, 'line', 'U_hist_ingfah03', '2026-11-10 12:19:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (127, 14, 'line', 'U_hist_namwan05', '2026-11-10 15:47:44');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (128, 7, 'local', '@karn_sk', '2026-11-10 09:23:01');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (129, 15, 'local', '@james_th', '2026-11-11 10:33:08');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (130, 12, 'line', 'U_hist_ploysai04', '2026-11-12 21:37:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (131, 1, 'admin', '@admin', '2026-11-12 20:07:16');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (132, 6, 'line', 'U_hist_praewa01', '2026-11-12 19:28:40');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (133, 12, 'line', 'U_hist_ploysai04', '2026-11-12 13:14:22');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (134, 16, 'line', 'U_hist_kaopun06', '2026-11-13 09:30:59');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (135, 7, 'local', '@karn_sk', '2026-11-13 23:36:42');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (136, 8, 'line', 'U_hist_mint02', '2026-11-13 17:26:37');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (137, 16, 'line', 'U_hist_kaopun06', '2026-11-13 18:14:39');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (138, 6, 'line', 'U_hist_praewa01', '2026-11-14 09:57:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (139, 15, 'local', '@james_th', '2026-11-14 11:19:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (140, 13, 'local', '@boss_pt', '2026-11-15 19:47:19');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (141, 17, 'local', '@benz_cw', '2026-11-15 18:10:06');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (142, 7, 'local', '@karn_sk', '2026-11-16 10:53:23');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (143, 9, 'local', '@thanakorn99', '2026-11-16 09:32:15');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (144, 13, 'local', '@boss_pt', '2026-11-16 18:06:29');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (145, 1, 'admin', '@admin', '2026-11-17 12:02:03');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (146, 12, 'line', 'U_hist_ploysai04', '2026-11-17 18:28:15');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (147, 16, 'line', 'U_hist_kaopun06', '2026-11-17 11:46:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (148, 11, 'local', '@pond_dev', '2026-11-17 13:28:50');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (149, 10, 'line', 'U_hist_ingfah03', '2026-11-18 13:07:19');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (150, 1, 'admin', '@admin', '2026-11-18 11:59:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (151, 6, 'line', 'U_hist_praewa01', '2026-11-19 10:34:54');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (152, 13, 'local', '@boss_pt', '2026-11-19 10:39:56');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (153, 14, 'line', 'U_hist_namwan05', '2026-11-20 13:06:35');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (154, 1, 'admin', '@admin', '2026-11-20 22:01:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (155, 20, 'line', 'U_hist_baifern08', '2026-11-20 21:54:04');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (156, 13, 'local', '@boss_pt', '2026-11-21 09:50:48');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (157, 10, 'line', 'U_hist_ingfah03', '2026-11-21 14:03:09');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (158, 10, 'line', 'U_hist_ingfah03', '2026-11-22 16:38:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (159, 13, 'local', '@boss_pt', '2026-11-22 17:33:12');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (160, 15, 'local', '@james_th', '2026-11-22 10:39:52');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (161, 20, 'line', 'U_hist_baifern08', '2026-11-22 16:04:00');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (162, 18, 'line', 'U_hist_maprang07', '2026-11-23 12:42:01');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (163, 1, 'admin', '@admin', '2026-11-23 19:18:36');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (164, 1, 'admin', '@admin', '2026-11-23 11:37:20');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (165, 8, 'line', 'U_hist_mint02', '2026-11-23 18:40:44');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (166, 14, 'line', 'U_hist_namwan05', '2026-11-24 21:32:27');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (167, 15, 'local', '@james_th', '2026-11-24 18:38:37');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (168, 8, 'line', 'U_hist_mint02', '2026-11-24 12:30:52');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (169, 20, 'line', 'U_hist_baifern08', '2026-11-25 10:05:34');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (170, 13, 'local', '@boss_pt', '2026-11-25 19:07:47');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (171, 8, 'line', 'U_hist_mint02', '2026-11-25 14:42:10');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (172, 1, 'admin', '@admin', '2026-11-26 12:48:14');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (173, 19, 'local', '@tonkla24', '2026-11-26 12:03:19');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (174, 1, 'admin', '@admin', '2026-11-26 20:56:22');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (175, 1, 'admin', '@admin', '2026-11-27 18:41:38');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (176, 15, 'local', '@james_th', '2026-11-27 13:49:15');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (177, 1, 'admin', '@admin', '2026-11-27 15:29:24');
INSERT INTO login_logs (id, user_id, auth_provider, identifier, logged_in_at) VALUES (178, 24, 'local', '@testuser', '2026-11-27 15:30:08');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (1, 2, 5, 'คัดกรองสารแพ้แม่น', 'ผิวมัน', 'ปกติซื้อสกินแคร์ทีไรต้องมานั่งเพ่งฉลากหลังกล่องเองตลอด เว็บนี้เลือกสารที่แพ้ไว้ครั้งเดียวแล้วตัดของที่มีน้ำหอมกับแอลกอฮอล์ออกให้ทันที ประหยัดเวลาและไม่ต้องเสี่ยงหน้าพังแล้วครับ', '2026-10-12 14:12:00', '2026-10-12 14:12:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (2, 3, 5, 'จัดเซ็ตตรงงบ', 'ผิวแห้ง', 'ชอบฟีเจอร์ตั้งงบ 1,500 บาทแล้วจัดให้ครบ 4 ขั้นตอนเช้า–เย็นแบบไม่เกินงบเลย ได้ของจริงที่หาซื้อได้ตาม Watsons ไม่ต้องมานั่งบวกราคาเองทีละขวด', '2026-10-20 14:19:00', '2026-10-20 14:19:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (3, 4, 5, 'อ่านฉลาก INCI ง่าย', 'ผิวมัน', 'หน้าอธิบายส่วนผสม INCI เข้าใจง่ายมาก บอกชัดเจนเลยว่าสารไหนช่วยเรื่องอะไรและโอกาสระคายเคืองระดับไหน มือใหม่หัดดูแลผิวอย่างเราอ่านแล้วเก็ตทันที', '2026-10-27 14:26:00', '2026-10-27 14:26:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (4, 5, 4, 'ใช้งานลื่นและเข้าใจง่าย', 'ผิวแพ้ง่าย', 'หน้าตาเว็บสะอาดตา ใช้ง่ายมาก ล็อกอินผ่าน LINE ปุ๊บก็เซฟ Routine เช้า–เย็นเก็บไว้ดูตอนไปซื้อของได้เลย อยากให้เพิ่มแบรนด์เกาหลีเข้ามาอีกเรื่อยๆ ค่ะ', '2026-11-03 14:33:00', '2026-11-03 14:33:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (5, 6, 5, 'คัดกรองสารแพ้แม่น', 'ผิวแพ้ง่าย', 'ผิวแพ้ง่ายมาก แพ้ทั้งน้ำหอมและ SLS พอเข้าหน้าแคตตาล็อกแล้วมีป้ายเตือนสีแดงกับปุ่มซ่อนสินค้าที่มีสารที่เราแพ้คือสบายใจขึ้นเยอะเลยค่ะ', '2026-11-09 14:40:00', '2026-11-09 14:40:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (6, 7, 5, 'จัดเซ็ตตรงงบ', 'ผิวมัน', 'เป็นนักศึกษางบไม่เยอะ ตั้งงบไว้ 1,000 ต้นๆ ระบบยังจัดคลีนเซอร์ เซรั่ม มอยส์เจอร์ และกันแดดให้ครบแถมเหลือเงินทอน คุ้มเกินคาดครับ', '2026-11-15 14:47:00', '2026-11-15 14:47:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (7, 8, 5, 'อ่านฉลาก INCI ง่าย', 'ผิวผสม', 'ดีใจที่มีเว็บเช็กฉลากจริงแบบนี้ ไม่ใช่แค่โฆษณาหน้าขวด เทียบสารก่อภูมิแพ้ให้เห็นตรงๆ พร้อมลิงก์ไปเช็กราคาร้านจริง สะดวกมาก', '2026-11-19 14:54:00', '2026-11-19 14:54:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (8, 9, 4, 'ใช้งานลื่นและเข้าใจง่าย', 'ผิวมัน', 'ทำแบบประเมินผิวแค่ไม่ถึงนาทีก็ได้คำตอบเลย แถมบอกคะแนนความเหมาะสมเป็นเปอร์เซ็นต์ให้เทียบกันง่ายดีครับ ใช้เลือกกันแดดใหม่ได้ถูกใจมาก', '2026-11-23 14:01:00', '2026-11-23 14:01:00');
INSERT INTO site_reviews (id, user_id, rating, highlight_tag, skin_type_tag, comment, created_at, updated_at) VALUES (9, 10, 5, 'คัดกรองสารแพ้แม่น', 'ผิวแห้ง', 'เคยแพ้ Essential Oils โดยไม่รู้ตัว พอลองใช้เว็บนี้กรองดูถึงเห็นว่าหลายตัวที่เคยใช้มีสารนี้ซ่อนอยู่ ตอนนี้เปลี่ยนตามเซ็ตที่เว็บจัดให้แล้วผิวนิ่งขึ้นมากค่ะ', '2026-11-26 14:08:00', '2026-11-26 14:08:00');
