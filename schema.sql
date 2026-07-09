DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS apartments;

CREATE TABLE apartments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  address VARCHAR(200) NOT NULL,
  neighbourhood VARCHAR(80) NOT NULL,
  landlord VARCHAR(120),
  units INT,
  built INT,
  image_url VARCHAR(500)
);

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  initials VARCHAR(5)
);

CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  apt_id INT NOT NULL,
  user_id INT NOT NULL,
  rating TINYINT NOT NULL,
  body TEXT NOT NULL,
  created DATE NOT NULL,
  image_url VARCHAR(500),
  FOREIGN KEY (apt_id) REFERENCES apartments(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  review_id INT NOT NULL,
  user_id INT NOT NULL,
  body TEXT NOT NULL,
  created DATE NOT NULL,
  FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO apartments (id, name, address, neighbourhood, landlord, units, built, image_url) VALUES
(1, 'The Marlstone', '5160 Spring Garden Rd', 'Spring Garden', 'Northview Residential', 120, 1998, 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'),
(2, 'Park Victoria', '1496 Carlton St', 'South End', 'Southwest Properties', 60, 2015, 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800'),
(3, 'Le Marchant Towers', '1365 Le Marchant St', 'West End', 'Killam Properties', 88, 1976, 'https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800'),
(4, 'Fenwick Tower', '5599 Fenwick St', 'Downtown', 'Templeton Properties', 314, 1971, 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800'),
(5, 'Southpoint Apartments', '1050 South Park St', 'South End', 'Universal Realty', 140, 1985, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800');

INSERT INTO users (id, name, email, password, initials) VALUES
(1, 'Alex Mitchell', 'alex@dal.ca', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8nxLGzizXm.FKvYUUQKnUo/t5nH07O', 'AM'),
(2, 'James Chen', 'james@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8nxLGzizXm.FKvYUUQKnUo/t5nH07O', 'JC'),
(3, 'Priya Shah', 'priya@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8nxLGzizXm.FKvYUUQKnUo/t5nH07O', 'PS');

INSERT INTO reviews (id, apt_id, user_id, rating, body, created, image_url) VALUES
(1, 1, 1, 5, 'Clean building and great location. I had a good experience overall.', '2026-04-02', NULL),
(2, 2, 2, 5, 'Quiet building and management replies quickly. Rent is high, but the location is useful.', '2026-03-20', NULL),
(3, 2, 1, 4, 'Well maintained and calm. The only issue is the price compared to other apartments.', '2026-03-24', NULL),
(4, 3, 2, 4, 'Good building overall. Management is professional and responsive. Parking can be difficult.', '2026-04-01', NULL),
(5, 3, 1, 4, 'Lived here for two years. Quiet neighbours, solid construction, and the Quinpool Road location is convenient.', '2026-04-19', NULL),
(6, 3, 3, 3, 'Nice area, but the building feels old in some places. Elevator wait times can be annoying.', '2026-05-01', NULL),
(7, 4, 1, 3, 'The view from the 28th floor is incredible. The elevators are not always reliable.', '2026-02-10', NULL),
(8, 4, 3, 4, 'Great location and nice harbour views. Some noise at night, but manageable.', '2026-03-01', NULL),
(9, 5, 1, 2, 'Decent location near the park, but the building has maintenance issues.', '2026-01-12', NULL),
(10, 5, 3, 3, 'Average experience overall. The laundry room is always busy.', '2026-01-30', NULL);

INSERT INTO comments (id, review_id, user_id, body, created) VALUES
(1, 4, 1, 'How long was the parking waitlist when you moved in?', '2026-04-03'),
(2, 4, 2, 'It was around five months when I applied.', '2026-04-04'),
(3, 7, 3, 'Did the elevators break often or only during busy times?', '2026-02-12');
