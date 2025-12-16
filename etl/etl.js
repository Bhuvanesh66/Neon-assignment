const { Client } = require("pg");
const fs = require("fs");
const csv = require("csv-parser");
const { createWriteStream } = require("fs");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

let logStream = createWriteStream("etl/etl.log", { flags: "a" });

function log(message) {
  const timestamp = new Date().toISOString();
  const msg = `[${timestamp}] ${message}`;
  console.log(msg);
  logStream.write(msg + "\n");
}

// ============================================
// STEP 1: EXTRACT - Read CSV
// ============================================
async function extractCSV(filepath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(filepath)
      .pipe(csv())
      .on("data", (data) => rows.push(data))
      .on("end", () => {
        log(`✅ EXTRACT: Extracted ${rows.length} rows from ${filepath}`);
        resolve(rows);
      })
      .on("error", reject);
  });
}

// ============================================
// STEP 2: TRANSFORM - Separate into 4 entities
// ============================================
function transformData(rows) {
  log("🔄 TRANSFORM: Starting data transformation...");

  const departments = {};
  const students = {};
  const courses = {};
  const enrollments = [];
  let skipped = 0;
  let errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    try {
      // Clean up data
      const studentId = parseInt(row.StudentID) || null;
      const studentName = row.StudentName ? row.StudentName.trim() : "";
      const email = row.Email ? row.Email.toLowerCase().trim() : "";
      const year = parseInt(row.Year) || null;
      const deptId = parseInt(row.DepartmentID) || null;
      const deptName = row.DepartmentName ? row.DepartmentName.trim() : "";
      const head = row.HeadOfDepartment ? row.HeadOfDepartment.trim() : "";
      const courseId = parseInt(row.CourseID) || null;
      const courseName = row.CourseName ? row.CourseName.trim() : "";
      const credits = parseInt(row.Credits) || 3;
      let grade = row.Grade ? row.Grade.trim().toUpperCase() : null;

      // Validate & normalize grade
      if (grade && !["A", "B", "C", "D", "F"].includes(grade)) {
        log(
          `⚠️  TRANSFORM Row ${i + 1}: Invalid grade '${
            row.Grade
          }' for ${studentName} - setting to NULL`
        );
        grade = null;
      }

      // Validate year
      if (year && (year < 1 || year > 4)) {
        log(
          `⚠️  TRANSFORM Row ${i + 1}: Invalid year '${
            row.Year
          }' (must be 1-4) for ${studentName} - skipping`
        );
        skipped++;
        errors.push(`Row ${i + 1}: Invalid year`);
        continue;
      }

      // Validate email
      if (!email || !email.includes("@")) {
        log(
          `⚠️  TRANSFORM Row ${
            i + 1
          }: Invalid/missing email for ${studentName} - skipping`
        );
        skipped++;
        errors.push(`Row ${i + 1}: Invalid/missing email`);
        continue;
      }

      // Validate student name
      if (!studentName) {
        log(`⚠️  TRANSFORM Row ${i + 1}: Missing student name - skipping`);
        skipped++;
        errors.push(`Row ${i + 1}: Missing student name`);
        continue;
      }

      // Extract Department (if it exists)
      if (deptId && deptName) {
        if (!departments[deptId]) {
          departments[deptId] = {
            id: deptId,
            name: deptName,
            head: head || "TBD",
          };
          log(`📌 TRANSFORM: Extracted Department ${deptId} - ${deptName}`);
        }
      }

      // Extract Student (deduplicate by email)
      if (studentName && email && year && deptId) {
        if (!students[email]) {
          students[email] = {
            id: studentId,
            name: studentName,
            email: email,
            year: year,
            deptId: deptId,
          };
          log(`👤 TRANSFORM: Extracted Student ${email} - ${studentName}`);
        } else {
          log(
            `⚠️  TRANSFORM Row ${
              i + 1
            }: Duplicate student email '${email}' - keeping first occurrence`
          );
        }
      }

      // Extract Course (if it exists)
      if (courseId && courseName) {
        if (!courses[courseId]) {
          courses[courseId] = {
            id: courseId,
            name: courseName,
            deptId: deptId || 1, // Default to CS if missing
            credits: credits,
          };
          log(`📚 TRANSFORM: Extracted Course ${courseId} - ${courseName}`);
        }
      }

      // Extract Enrollment (if all required fields exist)
      if (studentId && courseId && email) {
        enrollments.push({
          studentEmail: email,
          courseId: courseId,
          grade: grade,
        });
        log(
          `📝 TRANSFORM: Extracted Enrollment - ${email} → Course ${courseId}`
        );
      }
    } catch (err) {
      log(`❌ TRANSFORM Row ${i + 1}: Error processing row: ${err.message}`);
      errors.push(`Row ${i + 1}: ${err.message}`);
    }
  }

  log(`\n📊 TRANSFORM SUMMARY:`);
  log(`✅ Extracted ${Object.keys(departments).length} unique departments`);
  log(`✅ Extracted ${Object.keys(students).length} unique students`);
  log(`✅ Extracted ${Object.keys(courses).length} unique courses`);
  log(`✅ Extracted ${enrollments.length} enrollments`);
  log(`⚠️  Skipped ${skipped} invalid rows`);
  log(`Errors: ${errors.length > 0 ? errors.join(", ") : "None"}\n`);

  return { departments, students, courses, enrollments };
}

// ============================================
// STEP 3: LOAD - Insert into database
// ============================================
async function loadToDatabase(data) {
  try {
    await client.connect();
    log("✅ LOAD: Connected to database");

    // 1. Load Departments
    log("📤 LOAD: Loading departments...");
    let deptCount = 0;
    for (const [deptId, dept] of Object.entries(data.departments)) {
      try {
        await client.query(
          "INSERT INTO department (dept_id, name, head) VALUES ($1, $2, $3) ON CONFLICT (dept_id) DO NOTHING",
          [dept.id, dept.name, dept.head]
        );
        deptCount++;
      } catch (err) {
        log(`❌ LOAD: Error inserting department ${deptId}: ${err.message}`);
      }
    }
    log(
      `✅ LOAD: ${deptCount}/${
        Object.keys(data.departments).length
      } departments inserted`
    );

    // 2. Load Students
    log("📤 LOAD: Loading students...");
    let studentsInserted = 0;
    let studentsDuplicate = 0;
    for (const [email, student] of Object.entries(data.students)) {
      try {
        const result = await client.query(
          "INSERT INTO student (name, email, year, dept_id) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING student_id",
          [student.name, student.email, student.year, student.deptId]
        );
        if (result.rowCount > 0) {
          studentsInserted++;
          // Store the actual generated ID for enrollments
          data.students[email].generatedId = result.rows[0].student_id;
        } else {
          studentsDuplicate++;
        }
      } catch (err) {
        log(`❌ LOAD: Error inserting student ${email}: ${err.message}`);
      }
    }
    log(
      `✅ LOAD: ${studentsInserted} students inserted, ${studentsDuplicate} duplicates skipped`
    );

    // 3. Load Courses
    log("📤 LOAD: Loading courses...");
    let coursesInserted = 0;
    let coursesDuplicate = 0;
    for (const [courseId, course] of Object.entries(data.courses)) {
      try {
        const result = await client.query(
          "INSERT INTO course (course_id, name, dept_id, credits) VALUES ($1, $2, $3, $4) ON CONFLICT (course_id) DO NOTHING",
          [course.id, course.name, course.deptId, course.credits]
        );
        if (result.rowCount > 0) {
          coursesInserted++;
        } else {
          coursesDuplicate++;
        }
      } catch (err) {
        log(`❌ LOAD: Error inserting course ${courseId}: ${err.message}`);
      }
    }
    log(
      `✅ LOAD: ${coursesInserted} courses inserted, ${coursesDuplicate} duplicates skipped`
    );

    // 4. Load Enrollments
    log("📤 LOAD: Loading enrollments...");
    let enrollmentsInserted = 0;
    let enrollmentsFailed = 0;
    for (const enrollment of data.enrollments) {
      try {
        // Get the student_id from the denormalized data
        const student = data.students[enrollment.studentEmail];
        if (student && student.generatedId) {
          await client.query(
            "INSERT INTO enrollment (student_id, course_id, grade) VALUES ($1, $2, $3) ON CONFLICT (student_id, course_id) DO NOTHING",
            [student.generatedId, enrollment.courseId, enrollment.grade]
          );
          enrollmentsInserted++;
        }
      } catch (err) {
        enrollmentsFailed++;
        log(`❌ LOAD: Error inserting enrollment: ${err.message}`);
      }
    }
    log(
      `✅ LOAD: ${enrollmentsInserted} enrollments inserted, ${enrollmentsFailed} failed`
    );

    await client.end();
    log("✅ LOAD: Database connection closed");
  } catch (err) {
    log(`❌ LOAD: Database error: ${err.message}`);
    throw err;
  }
}

// ============================================
// MAIN ETL FUNCTION
// ============================================
async function runETL(csvPath) {
  log("═══════════════════════════════════════════════════════════");
  log("🚀 ETL PIPELINE START - Denormalized Student Enrollment Data");
  log("═══════════════════════════════════════════════════════════");
  log(`CSV Path: ${csvPath}`);
  log(`Start Time: ${new Date().toISOString()}`);
  log("");

  try {
    // Extract
    const rawRows = await extractCSV(csvPath);
    log("");

    // Transform
    const data = transformData(rawRows);
    log("");

    // Load
    await loadToDatabase(data);
    log("");

    log("═══════════════════════════════════════════════════════════");
    log("✅ ETL PIPELINE COMPLETE - SUCCESS");
    log(`End Time: ${new Date().toISOString()}`);
    log("═══════════════════════════════════════════════════════════");
  } catch (err) {
    log("");
    log("═══════════════════════════════════════════════════════════");
    log(`❌ ETL PIPELINE FAILED: ${err.message}`);
    log("═══════════════════════════════════════════════════════════");
  }

  logStream.end();
}

// Execute
runETL("./data/messy.csv");
