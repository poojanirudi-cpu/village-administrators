
-- =====================================================
-- THE VILLAGE ADMINISTRATOR
-- DATABASE SETUP
-- =====================================================

CREATE DATABASE IF NOT EXISTS village_admin;

USE village_admin;


-- =====================================================
-- USERS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    phone VARCHAR(10) NOT NULL,

    permanent_address TEXT,

    current_address TEXT,

    district VARCHAR(100) NOT NULL,

    ward INT NULL,

    password VARCHAR(255) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =====================================================
-- END OF DATABASE SETUP
-- =====================================================
