-- ============================================
-- SEED DATA: Sample records for testing
-- Extracted from cleaned denormalized data
-- ============================================

-- Insert Departments (from unique DepartmentID values)
INSERT INTO department (dept_id, name, head) VALUES
(1, 'Computer Science', 'Dr. Smith'),
(2, 'Mathematics', 'Dr. Brown'),
(3, 'Physics', 'Dr. Wilson'),
(4, 'Biology', 'Dr. Green'),
(5, 'Art', 'Dr. Taylor'),
(6, 'History', 'Dr. King'),
(7, 'Economics', 'Dr. Clark'),
(8, 'Chemistry', 'Dr. White');

-- Insert Students (deduplicated by email, filtered for valid data)
INSERT INTO student (name, email, year, dept_id) VALUES
('Mike Miller', 'mike.miller1@example.com', 1, 6),
('Alice Johnson', 'alice.johnson@example.com', 2, 1),
('Alice Hall', 'alice.hall2@example.com', 3, 7),
('Nina Allen', 'nina.allen3@example.com', 1, 5),
('Rachel Allen', 'rachel.allen4@example.com', 2, 4),
('Rachel Brown', 'rachel.brown5@example.com', 4, 2),
('Bob Allen', 'bob.allen6@example.com', 4, 3),
('Kevin Brown', 'kevin.brown7@example.com', 2, 3),
('Laura Johnson', 'laura.johnson11@example.com', 2, 1),
('Jane Miller', 'jane.miller10@example.com', 2, 5),
('Kevin Davis', 'kevin.davis24@example.com', 3, 7),
('Quinn Williams', 'quinn.williams17@example.com', 1, 6),
('Tina Smith', 'tina.smith19@example.com', 4, 8),
('Laura Lee', 'laura.lee30@example.com', 4, 1),
('Oscar Davis', 'oscar.davis34@example.com', 2, 1),
('Nina Johnson', 'nina.johnson33@example.com', 3, 5);

-- Insert Courses (unique CourseID values)
INSERT INTO course (course_id, name, dept_id, credits) VALUES
(1, 'Intro to Programming', 1, 3),
(2, 'Data Structures', 1, 4),
(3, 'Databases', 1, 4),
(4, 'Calculus I', 2, 4),
(5, 'Linear Algebra', 2, 3),
(6, 'Physics I', 3, 3),
(7, 'Modern Art', 5, 3),
(8, 'Microeconomics', 7, 3);

-- Insert Enrollments (valid grade only: A-F or NULL)
INSERT INTO enrollment (student_id, course_id, grade) VALUES
(1, 1, 'A'),      -- Mike Miller -> Intro to Programming
(2, 1, 'B'),      -- Alice Johnson -> Intro to Programming
(2, 2, NULL),     -- Alice Johnson -> Data Structures (not graded)
(3, 4, 'A'),      -- Alice Hall -> Calculus I
(4, 7, 'B'),      -- Nina Allen -> Modern Art
(5, 1, 'D'),      -- Rachel Allen -> Intro to Programming
(6, 5, 'C'),      -- Rachel Brown -> Linear Algebra
(7, 6, 'A'),      -- Bob Allen -> Physics I
(8, 7, 'B'),      -- Kevin Brown -> Modern Art
(9, 3, 'B'),      -- Laura Johnson -> Databases
(10, 7, 'A'),     -- Jane Miller -> Modern Art
(11, 8, 'C'),     -- Kevin Davis -> Microeconomics
(12, 1, 'A'),     -- Quinn Williams -> Intro to Programming
(13, 6, 'F'),     -- Tina Smith -> Physics I
(14, 2, 'A'),     -- Laura Lee -> Data Structures
(15, 3, NULL),    -- Oscar Davis -> Databases (not graded)
(16, 8, 'C');     -- Nina Johnson -> Microeconomics
