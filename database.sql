CREATE DATABASE IF NOT EXISTS melrose_school CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE melrose_school;

CREATE TABLE IF NOT EXISTS student_records (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  roll VARCHAR(50) NOT NULL,
  father VARCHAR(150) DEFAULT '',
  class_name VARCHAR(30) DEFAULT '',
  present_days INT DEFAULT 0,
  absent_days INT DEFAULT 0,
  total_days INT DEFAULT 0,
  fee_monthly DECIMAL(12,2) DEFAULT 0,
  fee_paid DECIMAL(12,2) DEFAULT 0,
  performance VARCHAR(50) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_student_roll (roll)
);

CREATE TABLE IF NOT EXISTS admissions (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  father VARCHAR(150) DEFAULT '',
  father_cnic VARCHAR(30) DEFAULT '',
  student_bform VARCHAR(30) DEFAULT '',
  admission_no VARCHAR(30) DEFAULT '',
  religion VARCHAR(50) DEFAULT '',
  caste VARCHAR(50) DEFAULT '',
  last_school VARCHAR(200) DEFAULT '',
  class_name VARCHAR(30) DEFAULT '',
  dob DATE NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT,
  admission_fee DECIMAL(12,2) DEFAULT 0,
  paid_fee DECIMAL(12,2) DEFAULT 0,
  admission_date DATE NULL,
  status VARCHAR(30) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS results (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  roll VARCHAR(50) NOT NULL,
  father VARCHAR(150) DEFAULT '',
  class_name VARCHAR(30) DEFAULT '',
  session VARCHAR(30) DEFAULT '',
  term VARCHAR(30) DEFAULT '',
  obtained DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) DEFAULT 0,
  percentage DECIMAL(6,2) DEFAULT 0,
  grade VARCHAR(10) DEFAULT '',
  remarks VARCHAR(50) DEFAULT '',
  attendance VARCHAR(20) DEFAULT '0%',
  present_days INT DEFAULT 0,
  absent_days INT DEFAULT 0,
  total_days INT DEFAULT 0,
  learning_obtained DECIMAL(12,2) DEFAULT 0,
  learning_total DECIMAL(12,2) DEFAULT 300,
  yearly_attendance_obtained DECIMAL(12,2) DEFAULT 0,
  yearly_attendance_total DECIMAL(12,2) DEFAULT 138,
  activities_obtained DECIMAL(12,2) DEFAULT 0,
  activities_total DECIMAL(12,2) DEFAULT 300,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS result_subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  result_id VARCHAR(100) NOT NULL,
  subject_name VARCHAR(100) NOT NULL,
  mid_obtained DECIMAL(12,2) DEFAULT 0,
  final_obtained DECIMAL(12,2) DEFAULT 0,
  mid_total DECIMAL(12,2) DEFAULT 100,
  final_total DECIMAL(12,2) DEFAULT 100,
  FOREIGN KEY (result_id) REFERENCES results(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fee_records (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  roll VARCHAR(50) NOT NULL,
  class_name VARCHAR(30) DEFAULT '',
  month VARCHAR(20) DEFAULT '',
  year VARCHAR(10) DEFAULT '',
  fee_amount DECIMAL(12,2) DEFAULT 0,
  discount DECIMAL(12,2) DEFAULT 0,
  net_fee DECIMAL(12,2) DEFAULT 0,
  paid_amount DECIMAL(12,2) DEFAULT 0,
  due_amount DECIMAL(12,2) DEFAULT 0,
  payment_method VARCHAR(30) DEFAULT 'Cash',
  payment_date DATE NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
