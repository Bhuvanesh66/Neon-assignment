-- ============================================
-- SQL REPORTING QUERIES
-- ============================================
 -- 1. Aggregation: Count students per department
-- Shows which departments are most popular

SELECT d.name AS department_name,
       COUNT(s.student_id) AS student_count
FROM department d
LEFT JOIN student s ON d.dept_id = s.dept_id
GROUP BY d.dept_id,
         d.name
ORDER BY student_count DESC;

-- 2. Aggregation: Average GPA per course
-- Calculates GPA: A=4, B=3, C=2, D=1, F=0

SELECT c.name AS course_name,
       ROUND(AVG( CASE
                      WHEN e.grade = 'A' THEN 4.0
                      WHEN e.grade = 'B' THEN 3.0
                      WHEN e.grade = 'C' THEN 2.0
                      WHEN e.grade = 'D' THEN 1.0
                      WHEN e.grade = 'F' THEN 0.0
                      ELSE NULL
                  END ), 2) AS average_gpa,
       COUNT(e.grade) AS graded_students
FROM course c
JOIN enrollment e ON c.course_id = e.course_id
GROUP BY c.course_id,
         c.name
ORDER BY average_gpa DESC;

-- 3. JOIN-Heavy: Student Transcript Report
-- Shows student name, department, course, and grade

SELECT s.name AS student_name,
       d.name AS department,
       c.name AS course_name,
       COALESCE(e.grade, 'Not Graded') AS grade
FROM student s
JOIN department d ON s.dept_id = d.dept_id
JOIN enrollment e ON s.student_id = e.student_id
JOIN course c ON e.course_id = c.course_id
ORDER BY s.name,
         c.name;

-- 4. Data Quality: Detect potential duplicates (by name)
-- Finds students with same name but different emails

SELECT name,
       COUNT(*)
FROM student
GROUP BY name
HAVING COUNT(*) > 1;

-- 5. Performance Analysis: Query with vs without Index
-- Explain Plan for finding students in a specific department
EXPLAIN ANALYZE
SELECT *
FROM student
WHERE dept_id = 1;

