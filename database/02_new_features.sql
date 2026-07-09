-- New Features Enhancement - Database Schema Updates
USE smart_traffic_db;

-- 1. Weather Data Table
CREATE TABLE IF NOT EXISTS weather_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    temperature DECIMAL(5,2),
    humidity INT,
    wind_speed DECIMAL(5,2),
    weather_condition VARCHAR(50),
    visibility_km DECIMAL(5,2),
    precipitation_mm DECIMAL(5,2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_weather_location ON weather_data(location_lat, location_lng);
CREATE INDEX idx_weather_time ON weather_data(recorded_at);

-- 2. Pollution Data Table
CREATE TABLE IF NOT EXISTS pollution_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    aqi INT COMMENT 'Air Quality Index 0-500',
    pm25 DECIMAL(7,2) COMMENT 'PM2.5 micrograms per cubic meter',
    pm10 DECIMAL(7,2) COMMENT 'PM10 micrograms per cubic meter',
    no2 DECIMAL(7,2) COMMENT 'Nitrogen Dioxide ppb',
    so2 DECIMAL(7,2) COMMENT 'Sulfur Dioxide ppb',
    co DECIMAL(7,2) COMMENT 'Carbon Monoxide ppm',
    o3 DECIMAL(7,2) COMMENT 'Ozone ppb',
    pollution_level ENUM('Good', 'Moderate', 'Unhealthy_For_Sensitive', 'Unhealthy', 'Very_Unhealthy', 'Hazardous'),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_pollution_location ON pollution_data(location_lat, location_lng);
CREATE INDEX idx_pollution_time ON pollution_data(recorded_at);

-- 3. Incidents Table
CREATE TABLE IF NOT EXISTS incidents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    road_id INT,
    incident_type ENUM('Accident', 'Breakdown', 'Hazard', 'Road_Construction', 'Weather_Event', 'Congestion'),
    severity ENUM('Minor', 'Moderate', 'Severe', 'Critical'),
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    description TEXT,
    reported_by INT,
    images_url JSON,
    status ENUM('Reported', 'Acknowledged', 'In_Progress', 'Resolved', 'Closed'),
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    assigned_to INT,
    FOREIGN KEY (road_id) REFERENCES Roads(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_by) REFERENCES Users(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_to) REFERENCES Users(id) ON DELETE SET NULL
);
CREATE INDEX idx_incidents_road ON incidents(road_id);
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_incidents_time ON incidents(reported_at);

-- 4. Vehicle Tracking Table
CREATE TABLE IF NOT EXISTS vehicle_tracking (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT,
    location_lat DECIMAL(10,8),
    location_lng DECIMAL(11,8),
    speed_kmh INT,
    heading INT,
    altitude INT,
    accuracy DECIMAL(5,2),
    tracking_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE CASCADE
);
CREATE INDEX idx_tracking_vehicle ON vehicle_tracking(vehicle_id);
CREATE INDEX idx_tracking_time ON vehicle_tracking(tracking_timestamp);

-- 5. Route Suggestions Table
CREATE TABLE IF NOT EXISTS route_suggestions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    start_lat DECIMAL(10,8),
    start_lng DECIMAL(11,8),
    end_lat DECIMAL(10,8),
    end_lng DECIMAL(11,8),
    route_type ENUM('Fastest', 'Shortest', 'Scenic', 'Eco'),
    estimated_time INT COMMENT 'in minutes',
    distance_km DECIMAL(8,2),
    traffic_delay_minutes INT,
    pollution_level VARCHAR(50),
    weather_impact VARCHAR(255),
    suggested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
CREATE INDEX idx_route_user ON route_suggestions(user_id);
CREATE INDEX idx_route_time ON route_suggestions(suggested_at);

-- 6. Performance Metrics Table
CREATE TABLE IF NOT EXISTS performance_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    metric_type VARCHAR(100) COMMENT 'e.g., avg_congestion, response_time, api_calls',
    value DECIMAL(15,4),
    unit VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_metrics_type ON performance_metrics(metric_type);
CREATE INDEX idx_metrics_time ON performance_metrics(timestamp);

-- 7. User Permissions Table
CREATE TABLE IF NOT EXISTS user_permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    permission_name VARCHAR(100),
    granted BOOLEAN DEFAULT TRUE,
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    granted_by INT,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (granted_by) REFERENCES Users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_user_permission (user_id, permission_name)
);
CREATE INDEX idx_permissions_user ON user_permissions(user_id);

-- 8. System Performance Alerts Table
CREATE TABLE IF NOT EXISTS system_alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alert_type VARCHAR(100),
    severity ENUM('Info', 'Warning', 'Critical'),
    message TEXT,
    affected_component VARCHAR(100),
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL
);
CREATE INDEX idx_system_alerts_type ON system_alerts(alert_type);

-- 9. Notification Preferences Table
CREATE TABLE IF NOT EXISTS notification_preferences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    traffic_alerts BOOLEAN DEFAULT TRUE,
    weather_alerts BOOLEAN DEFAULT TRUE,
    emergency_alerts BOOLEAN DEFAULT TRUE,
    pollution_alerts BOOLEAN DEFAULT TRUE,
    email_notifications BOOLEAN DEFAULT FALSE,
    push_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);
CREATE INDEX idx_notification_prefs_user ON notification_preferences(user_id);

-- Update Views
CREATE OR REPLACE VIEW View_Active_Incidents AS
SELECT i.id, r.name as road_name, i.incident_type, i.severity, i.description, i.reported_at, i.status
FROM incidents i
LEFT JOIN Roads r ON i.road_id = r.id
WHERE i.status IN ('Reported', 'Acknowledged', 'In_Progress');

CREATE OR REPLACE VIEW View_System_Health AS
SELECT 
    COUNT(DISTINCT CASE WHEN ih.recorded_at > DATE_SUB(NOW(), INTERVAL 1 HOUR) THEN ih.signal_id END) as signals_active,
    COUNT(DISTINCT CASE WHEN i.status IN ('Reported', 'Acknowledged', 'In_Progress') THEN i.id END) as active_incidents,
    COUNT(DISTINCT CASE WHEN ev.is_active THEN ev.id END) as emergency_vehicles_active
FROM traffic_history ih
CROSS JOIN incidents i
CROSS JOIN emergency_vehicles ev;

-- Stored Procedure for Real-time Metrics
DELIMITER //

CREATE PROCEDURE InsertPerformanceMetric(
    IN p_metric_type VARCHAR(100),
    IN p_value DECIMAL(15,4),
    IN p_unit VARCHAR(50)
)
BEGIN
    INSERT INTO performance_metrics (metric_type, value, unit)
    VALUES (p_metric_type, p_value, p_unit);
    
    -- Keep last 7 days of metrics only
    DELETE FROM performance_metrics 
    WHERE metric_type = p_metric_type 
    AND timestamp < DATE_SUB(NOW(), INTERVAL 7 DAY);
END //

CREATE PROCEDURE CreateIncident(
    IN p_road_id INT,
    IN p_incident_type VARCHAR(50),
    IN p_severity VARCHAR(20),
    IN p_location_lat DECIMAL(10,8),
    IN p_location_lng DECIMAL(11,8),
    IN p_description TEXT,
    IN p_reported_by INT
)
BEGIN
    INSERT INTO incidents (road_id, incident_type, severity, location_lat, location_lng, description, reported_by, status)
    VALUES (p_road_id, p_incident_type, p_severity, p_location_lat, p_location_lng, p_description, p_reported_by, 'Reported');
    
    -- Create system alert for critical incidents
    IF p_severity IN ('Severe', 'Critical') THEN
        INSERT INTO system_alerts (alert_type, severity, message, affected_component)
        VALUES (CONCAT('Incident_', p_incident_type), 'Critical', p_description, CONCAT('Road_', p_road_id));
    END IF;
END //

DELIMITER ;
