-- ============================================
-- VILLAGE ADMINISTRATOR DATABASE
-- ============================================

CREATE DATABASE IF NOT EXISTS village_administrator;

USE village_administrator;


-- ============================================
-- USERS TABLE
-- Stores signup/registration details
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    phone VARCHAR(15) NOT NULL,

    permanent_address TEXT,

    current_address TEXT,

    district VARCHAR(100) NOT NULL,

    mandal VARCHAR(100) NOT NULL,

    ward INT NULL,

    password VARCHAR(255) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================
-- LOCATIONS TABLE
-- Stores District and Mandal information
-- ============================================

CREATE TABLE IF NOT EXISTS locations (
    id INT AUTO_INCREMENT PRIMARY KEY,

    district VARCHAR(100) NOT NULL,

    mandal VARCHAR(100) NOT NULL
);


-- ============================================
-- SAMPLE MANDAL DATA
-- You can add more later
-- ============================================

INSERT INTO locations (district, mandal) VALUES

('Adilabad', 'Adilabad Rural'),
('Adilabad', 'Adilabad Urban'),
('Adilabad', 'Bazarhatnoor'),

('Bhadradri Kothagudem', 'Aswaraopeta'),
('Bhadradri Kothagudem', 'Bhadrachalam'),

('Hanumakonda', 'Hanumakonda'),

('Hyderabad', 'Amberpet'),
('Hyderabad', 'Bahadurpura'),
('Hyderabad', 'Charminar'),

('Jagtial', 'Jagtial'),

('Jangaon', 'Jangaon'),

('Jayashankar Bhupalapally', 'Bhupalapally'),

('Jogulamba Gadwal', 'Gadwal'),

('Kamareddy', 'Kamareddy'),

('Karimnagar', 'Karimnagar'),

('Khammam', 'Khammam'),

('Kumuram Bheem', 'Asifabad'),

('Mahabubabad', 'Mahabubabad'),

('Mahabubnagar', 'Mahabubnagar'),

('Mancherial', 'Mancherial'),

('Medak', 'Medak'),

('Medchal-Malkajgiri', 'Medchal'),

('Mulugu', 'Mulugu'),

('Nagarkurnool', 'Nagarkurnool'),

('Nalgonda', 'Nalgonda'),

('Narayanpet', 'Narayanpet'),

('Nirmal', 'Nirmal'),

('Nizamabad', 'Nizamabad'),

('Peddapalli', 'Peddapalli'),

('Rajanna Sircilla', 'Sircilla'),

('Rangareddy', 'Ibrahimpatnam'),
('Rangareddy', 'Shamshabad'),

('Sangareddy', 'Sangareddy'),

('Siddipet', 'Siddipet'),

('Suryapet', 'Suryapet'),

('Vikarabad', 'Vikarabad'),

('Wanaparthy', 'Wanaparthy'),

('Warangal', 'Warangal'),

('Yadadri Bhuvanagiri', 'Bhongir');
