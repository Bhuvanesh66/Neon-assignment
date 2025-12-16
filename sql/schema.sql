-- Create database schema for university management system
 -- Department table

CREATE TABLE IF NOT EXISTS department ( dept_id INTEGER PRIMARY KEY,
                                                                name VARCHAR(100) NOT NULL,
                                                                                  head VARCHAR(100) NOT NULL);

-- Student table

CREATE TABLE IF NOT EXISTS student ( student_id SERIAL PRIMARY KEY,
                                                               name VARCHAR(100) NOT NULL,
                                                                                 email VARCHAR(100) UNIQUE NOT NULL,
                                                                                                           year INTEGER CHECK (year >= 1
                                                                                                                               AND year <= 4), dept_id INTEGER REFERENCES department(dept_id));

-- Course table

CREATE TABLE IF NOT EXISTS course ( course_id INTEGER PRIMARY KEY,
                                                              name VARCHAR(100) NOT NULL,
                                                                                dept_id INTEGER REFERENCES department(dept_id),
                                                                                                           credits INTEGER DEFAULT 3 CHECK (credits > 0));

-- Enrollment table

CREATE TABLE IF NOT EXISTS enrollment ( student_id INTEGER REFERENCES student(student_id),
                                                                      course_id INTEGER REFERENCES course(course_id),
                                                                                                   grade CHAR(1) CHECK (grade IN ('A',
                                                                                                                                  'B',
                                                                                                                                  'C',
                                                                                                                                  'D',
                                                                                                                                  'F')), PRIMARY KEY (student_id,
                                                                                                                                                      course_id));