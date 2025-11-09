-- Users
INSERT INTO user (uname, email, password, birth_date, phone_numbers, home_town) VALUES
('John Doe', 'john.doe@example.com', 'password123', '1990-01-15', '123-456-7890', 'New York'),
('Jane Smith', 'jane.smith@example.com', 'password123', '1992-05-20', '234-567-8901', 'Los Angeles'),
('Peter Jones', 'peter.jones@example.com', 'password123', '1988-11-30', '345-678-9012', 'Chicago'),
('Mary Johnson', 'mary.johnson@example.com', 'password123', '1995-07-22', '456-789-0123', 'Houston'),
('Chris Lee', 'chris.lee@example.com', 'password123', '1998-03-10', '567-890-1234', 'Phoenix');

-- Communities
INSERT INTO community (cname, description, user_id) VALUES
