USE smart_traffic_db;
UPDATE Users SET password='$2b$10$/Ou0hHPB1I4sAJcwnPmilej8l993kbjDxq5R/mF1WlCwcFK3hFTjW' WHERE email='john.police@traffic.ai';
UPDATE Users SET password='$2b$10$TVsdNdNPLQ8jNnks9KXhMOzUXITXcJRfo3D/ZGIWkx1Q9MQUn/USm' WHERE email='alice@example.com';
SELECT email, role, password FROM Users;
