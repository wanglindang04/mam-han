INSERT INTO mam_han.role_permissions(role_key,permission) VALUES
('SystemAdmin','Media.Read'),('ContentAuthor','Media.Read'),('ContentAuthor','Media.Manage'),
('ContentReviewer','Media.Read'),('ContentPublisher','Media.Read') ON CONFLICT DO NOTHING;
