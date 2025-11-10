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
INSERT INTO post (title, content, user_id, community_id) VALUES
('React 19 New Features', 'Lets discuss the new features in React 19.', 1, 1),
('State Management in React', 'What is your favorite state management library for React?', 2, 1),
('Building a REST API with Express', 'A tutorial on building a REST API with Express and Node.js.', 2, 2),
('Top 5 Node.js Frameworks', 'A comparison of the top 5 Node.js frameworks.', 4, 2),
('The Principles of Design Thinking', 'An introduction to the principles of design thinking.', 3, 3),
('UI vs UX Design', 'What is the difference between UI and UX design?', 5, 3),
('GraphQL vs REST', 'Which one do you prefer and why?', 1, 1),
('Securing Node.js Applications', 'Best practices for securing Node.js applications.', 2, 2),
('The Future of Web Design', 'What are your predictions for the future of web design?', 3, 3),
('My Favorite React Hook', 'What is your most used React hook?', 1, 1);

-- Events
INSERT INTO event (event_title, event_description, event_date, location, user_id, community_id) VALUES
('React Conf 2025', 'The biggest React conference of the year.', '2025-12-01 10:00:00', 'Online', 1, 1),
('Node.js Interactive', 'A conference for the Node.js community.', '2025-11-15 09:00:00', 'Austin, TX', 2, 2),
('Design Thinking Workshop', 'A hands-on workshop on design thinking.', '2025-10-20 14:00:00', 'San Francisco, CA', 3, 3),
('React Meetup', 'A local meetup for React developers.', '2025-11-25 18:00:00', 'New York, NY', 1, 1),
('Node.js Security Summit', 'A deep dive into Node.js security.', '2025-12-10 11:00:00', 'Online', 2, 2);
