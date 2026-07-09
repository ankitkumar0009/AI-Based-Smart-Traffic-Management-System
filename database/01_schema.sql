-- AI Smart Traffic Management System - Database Schema
-- Run this script to create the database, tables, views, and stored procedures.

CREATE DATABASE IF NOT EXISTS smart_traffic_db;
USE smart_traffic_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Police', 'Operator', 'User') DEFAULT 'User',
    status ENUM('Active', 'Locked', 'Suspended') DEFAULT 'Active',
    failed_login_attempts INT DEFAULT 0,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. login_logs Table
CREATE TABLE IF NOT EXISTS login_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    device_info VARCHAR(255),
    status ENUM('Success', 'Failed') DEFAULT 'Success',
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
CREATE INDEX idx_login_logs_user ON login_logs(user_id);

-- 3. Vehicles Table
CREATE TABLE IF NOT EXISTS Vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    license_plate VARCHAR(20) NOT NULL UNIQUE,
    type VARCHAR(50),
    registration_date DATE,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
CREATE INDEX idx_vehicle_license ON Vehicles(license_plate);

-- 4. Roads Table
CREATE TABLE IF NOT EXISTS Roads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    start_point VARCHAR(100),
    end_point VARCHAR(100),
    distance_km DECIMAL(5,2)
);

-- 5. traffic_signals (Replaces Signals)
CREATE TABLE IF NOT EXISTS traffic_signals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    road_id INT,
    status ENUM('Red', 'Yellow', 'Green') DEFAULT 'Red',
    duration_seconds INT DEFAULT 30,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (road_id) REFERENCES Roads(id) ON DELETE CASCADE
);
CREATE INDEX idx_signals_road ON traffic_signals(road_id);

-- 6. traffic_history (Replaces TrafficLogs)
CREATE TABLE IF NOT EXISTS traffic_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    signal_id INT,
    density_level ENUM('Low', 'Medium', 'High', 'Severe') DEFAULT 'Low',
    vehicle_count INT DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (signal_id) REFERENCES traffic_signals(id) ON DELETE CASCADE
);
CREATE INDEX idx_traffic_history_signal ON traffic_history(signal_id);
CREATE INDEX idx_traffic_history_time ON traffic_history(recorded_at);

-- 7. accident_reports (Replaces Accidents)
CREATE TABLE IF NOT EXISTS accident_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    road_id INT,
    severity ENUM('Minor', 'Major', 'Fatal'),
    description TEXT,
    reported_by INT,
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (road_id) REFERENCES Roads(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_by) REFERENCES Users(id) ON DELETE SET NULL
);
CREATE INDEX idx_accidents_road ON accident_reports(road_id);

-- 8. emergency_vehicles (Replaces EmergencyVehicles)
CREATE TABLE IF NOT EXISTS emergency_vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    type ENUM('Ambulance', 'FireTruck', 'Police'),
    priority INT DEFAULT 1, -- 1 is highest priority
    is_active BOOLEAN DEFAULT TRUE,
    current_lat DECIMAL(10,8),
    current_lng DECIMAL(11,8),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE CASCADE
);

-- 9. notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message VARCHAR(255) NOT NULL,
    type ENUM('Traffic', 'Weather', 'Emergency', 'Accident', 'System'),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
CREATE INDEX idx_notifications_user ON notifications(user_id);

-- 10. Reports Table
CREATE TABLE IF NOT EXISTS Reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    generated_by INT,
    report_url VARCHAR(255),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generated_by) REFERENCES Users(id) ON DELETE SET NULL
);

-- 11. audit_logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    target_table VARCHAR(100),
    target_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
);

-- 12. user_activity Table
CREATE TABLE IF NOT EXISTS user_activity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    activity_type VARCHAR(100),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- 13. AI_predictions Table
CREATE TABLE IF NOT EXISTS AI_predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prediction_type ENUM('Congestion', 'Accident_Probability', 'Signal_Optimization'),
    road_id INT,
    predicted_value DECIMAL(10,2),
    confidence_score DECIMAL(5,2),
    prediction_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (road_id) REFERENCES Roads(id) ON DELETE CASCADE
);

-- 14. Alerts Table
CREATE TABLE IF NOT EXISTS Alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    type ENUM('Traffic', 'Weather', 'Emergency', 'Accident'),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- VIEWS
-- ==========================================

-- View to get current traffic status across all signals
CREATE OR REPLACE VIEW View_Current_Traffic AS
SELECT 
    s.id AS signal_id, 
    r.name AS road_name, 
    s.status, 
    s.location_lat, 
    s.location_lng,
    (SELECT density_level FROM traffic_history th WHERE th.signal_id = s.id ORDER BY recorded_at DESC LIMIT 1) as current_density,
    (SELECT vehicle_count FROM traffic_history th WHERE th.signal_id = s.id ORDER BY recorded_at DESC LIMIT 1) as current_vehicle_count
FROM traffic_signals s
JOIN Roads r ON s.road_id = r.id;

-- View to get unresolved accidents
CREATE OR REPLACE VIEW View_Active_Accidents AS
SELECT a.id, r.name as road_name, a.severity, a.description, a.reported_at
FROM accident_reports a
JOIN Roads r ON a.road_id = r.id
WHERE a.resolved = FALSE;

-- ==========================================
-- STORED PROCEDURES
-- ==========================================

DELIMITER //

-- Procedure to Update Signal Status
CREATE PROCEDURE UpdateSignalStatus(
    IN p_signal_id INT,
    IN p_status ENUM('Red', 'Yellow', 'Green')
)
BEGIN
    UPDATE traffic_signals 
    SET status = p_status 
    WHERE id = p_signal_id;
END //

-- Procedure to Resolve Accident
CREATE PROCEDURE ResolveAccident(
    IN p_accident_id INT,
    IN p_user_id INT
)
BEGIN
    UPDATE accident_reports 
    SET resolved = TRUE 
    WHERE id = p_accident_id;
    
    -- Log the action
    INSERT INTO audit_logs (user_id, action, target_table, target_id)
    VALUES (p_user_id, 'Resolved Accident', 'accident_reports', p_accident_id);
END //

-- Procedure to Log Traffic Density
CREATE PROCEDURE LogTrafficDensity(
    IN p_signal_id INT,
    IN p_density ENUM('Low', 'Medium', 'High', 'Severe'),
    IN p_vehicle_count INT
)
BEGIN
    INSERT INTO traffic_history (signal_id, density_level, vehicle_count) 
    VALUES (p_signal_id, p_density, p_vehicle_count);
END //

DELIMITER ;
