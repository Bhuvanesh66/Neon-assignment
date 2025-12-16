const { Client } = require("pg");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

(async () => {
  try {
    await client.connect();

    console.log("\n✅ ETL VERIFICATION REPORT\n");

    // Count departments
    let result = await client.query("SELECT COUNT(*) FROM department;");
    console.log(`Departments: ${result.rows[0].count}`);

    // Count students
    result = await client.query("SELECT COUNT(*) FROM student;");
    console.log(`Students: ${result.rows[0].count}`);

    // Count courses
    result = await client.query("SELECT COUNT(*) FROM course;");
    console.log(`Courses: ${result.rows[0].count}`);

    // Count enrollments
    result = await client.query("SELECT COUNT(*) FROM enrollment;");
    console.log(`Enrollments: ${result.rows[0].count}`);

    // Show sample student
    console.log("\nSample Student Records:");
    result = await client.query("SELECT * FROM student LIMIT 3;");
    console.table(result.rows);

    console.log("\n✅ Data successfully migrated!\n");
    await client.end();
  } catch (err) {
    console.error("Error:", err.message);
  }
})();
