const { Client } = require("pg");
const fs = require("fs");
require("dotenv").config();

const client = new Client({ connectionString: process.env.DATABASE_URL });

(async () => {
  try {
    await client.connect();

    console.log("--- Creating Views ---");
    const views = fs.readFileSync("./sql/views.sql", "utf8");
    await client.query(views);
    console.log("✅ Views created");

    console.log("--- Creating Procedures ---");
    const procs = fs.readFileSync("./sql/procedures.sql", "utf8");
    await client.query(procs);
    console.log("✅ Procedures created");

    console.log("\n--- REPORT 1: Students per Dept ---");
    const res1 = await client.query(`
      SELECT d.name, COUNT(s.student_id) as count 
      FROM department d LEFT JOIN student s ON d.dept_id = s.dept_id 
      GROUP BY d.name ORDER BY count DESC`);
    console.table(res1.rows);

    console.log("\n--- REPORT 2: Average GPA per Course ---");
    const res2 = await client.query(`
      SELECT c.name, ROUND(AVG(CASE WHEN e.grade='A' THEN 4.0 WHEN e.grade='B' THEN 3.0 ELSE 0 END), 2) as gpa 
      FROM course c JOIN enrollment e ON c.course_id = e.course_id 
      GROUP BY c.name ORDER BY gpa DESC`);
    console.table(res2.rows);

    console.log("\n--- TESTING VIEW: Student Performance ---");
    const resView = await client.query(
      "SELECT * FROM v_student_performance LIMIT 5"
    );
    console.table(resView.rows);

    console.log("\n--- OPTIMIZATION: EXPLAIN ANALYZE ---");
    const explain = await client.query(
      "EXPLAIN ANALYZE SELECT * FROM student WHERE dept_id = 1"
    );
    console.log(explain.rows.map((r) => r["QUERY PLAN"]).join("\n"));

    await client.end();
  } catch (err) {
    console.error(err);
  }
})();
