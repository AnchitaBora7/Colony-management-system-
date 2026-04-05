CREATE DATABASE IF NOT EXISTS colony_membership;
USE colony_membership;

CREATE TABLE IF NOT EXISTS members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  flat_number VARCHAR(30) NOT NULL,
  ownership_type ENUM('owner', 'tenant') NOT NULL DEFAULT 'tenant',
  role ENUM('member', 'admin') NOT NULL DEFAULT 'member',
  join_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
