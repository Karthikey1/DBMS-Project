-- Users
INSERT INTO user (uname, email, password, birth_date, phone_numbers, home_town) VALUES
('John Doe', 'john.doe@example.com', 'password123', '1990-01-15', '123-456-7890', 'New York'),
('Jane Smith', 'jane.smith@example.com', 'password123', '1992-05-20', '234-567-8901', 'Los Angeles'),
('Peter Jones', 'peter.jones@example.com', 'password123', '1988-11-30', '345-678-9012', 'Chicago'),
('Mary Johnson', 'mary.johnson@example.com', 'password123', '1995-07-22', '456-789-0123', 'Houston'),
('Chris Lee', 'chris.lee@example.com', 'password123', '1998-03-10', '567-890-1234', 'Phoenix');

-- Communities
INSERT INTO community (cname, description, user_id) VALUES
('React Developers', 'A community for React developers to share knowledge and best practices.', 1),
('Node.js Enthusiasts', 'A group for developers passionate about Node.js and its ecosystem.', 2),
('Design Thinkers', 'A place for designers to discuss and collaborate on design thinking principles.', 3);

-- Members
INSERT INTO members (user_id, community_id, role) VALUES
(1, 1, 'admin'),
(2, 1, 'member'),
(3, 1, 'member'),
(2, 2, 'admin'),
(1, 2, 'member'),
(4, 2, 'member'),
(3, 3, 'admin'),
(1, 3, 'member'),
(5, 3, 'moderator'),
(4, 1, 'moderator');

-- Posts
