-- AI Smart Traffic Management System - Sample Data Seed
-- Run this after schema.sql

USE smart_traffic_db;

-- 1. Insert Users
INSERT INTO Users (name, email, password, role) VALUES
('Admin User', 'admin@traffic.ai', '$2a$10$xyz...', 'Admin'),
('John Doe', 'john.police@traffic.ai', '$2a$10$abc...', 'Police'),
('Alice Smith', 'alice@example.com', '$2a$10$def...', 'User');

-- 2. Insert Roads
INSERT INTO Roads (name, start_point, end_point, distance_km) VALUES
('Highway 1', 'North City', 'South City', 15.5),
('Main Street', 'Downtown', 'Uptown', 5.2),
('Broadway Avenue', 'East End', 'West End', 8.0);

-- 3. Insert Vehicles
INSERT INTO Vehicles (user_id, license_plate, type, registration_date) VALUES
(3, 'ABC-1234', 'Sedan', '2022-05-10'),
(2, 'POL-001', 'SUV', '2020-01-15'),
(1, 'AMB-911', 'Van', '2021-08-20');

-- 4. Insert Emergency Vehicles
INSERT INTO emergency_vehicles (vehicle_id, type, priority, is_active, current_lat, current_lng) VALUES
(2, 'Police', 2, TRUE, 40.7128, -74.0060),
(3, 'Ambulance', 1, TRUE, 40.7138, -74.0070);

-- 5. Insert Signals
INSERT INTO traffic_signals (road_id, status, duration_seconds, location_lat, location_lng) VALUES
(1, 'Green', 45, 40.7128, -74.0060),
(2, 'Red', 30, 40.7138, -74.0070),
(3, 'Yellow', 10, 40.7148, -74.0080);

-- 6. Insert Traffic Logs (traffic_history)
INSERT INTO traffic_history (signal_id, density_level, vehicle_count) VALUES
(1, 'Medium', 45),
(2, 'High', 120),
(3, 'Low', 12);

-- 7. Insert Accidents
INSERT INTO accident_reports (road_id, severity, description, resolved, reported_by) VALUES
(2, 'Major', 'Two cars collided near intersection.', FALSE, 2),
(1, 'Minor', 'Fender bender.', TRUE, 3);

-- 8. Insert Alerts
INSERT INTO Alerts (message, type) VALUES
('Major accident on Main Street, avoid route.', 'Accident'),
('Heavy rain expected, drive carefully.', 'Weather');

-- 9. Insert Reports
INSERT INTO Reports (title, generated_by, report_url) VALUES
('Weekly Traffic Summary', 1, '/reports/weekly_123.pdf');

-- 10. Insert AI Predictions
INSERT INTO AI_predictions (prediction_type, road_id, predicted_value, confidence_score, prediction_time) VALUES
('Congestion', 1, 85.5, 92.0, DATE_ADD(NOW(), INTERVAL 1 HOUR)),
('Accident_Probability', 2, 60.0, 88.5, DATE_ADD(NOW(), INTERVAL 2 HOUR));

-- 11. Insert login logs
INSERT INTO login_logs (user_id, ip_address, device_info, status) VALUES
(1, '192.168.1.1', 'Chrome on Windows', 'Success'),
(3, '192.168.1.5', 'Safari on iOS', 'Success');
