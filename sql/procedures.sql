-- ============================================
-- STORED PROCEDURES & FUNCTIONS
-- ============================================
 -- Function: Get Student GPA
-- Usage: SELECT get_student_gpa(1);

CREATE OR REPLACE FUNCTION get_student_gpa(p_student_id INT) RETURNS DECIMAL AS $$
DECLARE
    avg_gpa DECIMAL;
BEGIN
    SELECT ROUND(AVG(
        CASE
            WHEN grade = 'A' THEN 4.0
            WHEN grade = 'B' THEN 3.0
            WHEN grade = 'C' THEN 2.0
            WHEN grade = 'D' THEN 1.0
            ELSE 0
        END
    ), 2) INTO avg_gpa
    FROM enrollment
    WHERE student_id = p_student_id AND grade IS NOT NULL;

    RETURN COALESCE(avg_gpa, 0.0);
END;
$$ LANGUAGE plpgsql;

-- Procedure: Register Student for Course
-- Usage: CALL register_student(1, 2);

CREATE OR REPLACE PROCEDURE register_student( p_student_id INT, p_course_id INT) LANGUAGE plpgsql AS $$
BEGIN
    -- Check if already enrolled
    IF EXISTS (SELECT 1 FROM enrollment WHERE student_id = p_student_id AND course_id = p_course_id) THEN
        RAISE NOTICE 'Student % is already enrolled in Course %', p_student_id, p_course_id;
        RETURN;
    END IF;

    -- Insert new enrollment
    INSERT INTO enrollment (student_id, course_id, enrolled_at)
    VALUES (p_student_id, p_course_id, NOW());

    RAISE NOTICE 'Successfully enrolled Student % in Course %', p_student_id, p_course_id;
END;
$$;

