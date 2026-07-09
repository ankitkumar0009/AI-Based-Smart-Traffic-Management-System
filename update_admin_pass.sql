USE smart_traffic_db;
UPDATE Users SET password='$2b$10$IRSJ9Vzy/wHB81OOPfgNZeJ8W7U6QLmP8fruBRaN3vpiBHVjtm472' WHERE email='admin@traffic.ai';
SELECT email, password FROM Users WHERE email='admin@traffic.ai';
