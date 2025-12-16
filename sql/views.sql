-- ============================================
-- DATABASE VIEWS
-- ============================================
 -- View 1: Student Performance Summary
-- Summarizes total courses taken and average GPA for each student

CREATE OR REPLACE VIEW v_student_performance AS
SELECT s.student_id,
       s.name,
       s.email,
       COUNT(e.course_id) AS courses_taken,
       ROUND(AVG( CASE
                      WHEN e.grade = 'A' THEN 4.0
                      WHEN e.grade = 'B' THEN 3.0
                      WHEN e.grade = 'C' THEN 2.0
                      WHEN e.grade = 'D' THEN 1.0
                      ELSE 0
                  END ), 2) AS gpa
FROM student s
LEFT JOIN enrollment e ON s.student_id = e.student_id
GROUP BY s.student_id,
         s.name,
         s.email;

-- View 2: Course Enrollment Stats
-- Shows how full each course is

CREATE OR REPLACE VIEW v_course_stats AS
SELECT c.name AS course,
       d.name AS department,
       COUNT(e.student_id) AS enrolled_count
FROM course c
JOIN department d ON c.dept_id = d.dept_id
LEFT JOIN enrollment e ON c.course_id = e.course_id
GROUP BY c.course_id,
         c.name,
         d.name;

