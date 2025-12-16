const { Client } = require("pg");
require("dotenv").config();

const client = new Client({ connectionString: process.env.DATABASE_URL });

(async () => {
  try {
    await client.connect();

    console.log("\n" + "=".repeat(60));
    console.log("📊 TITANIC DATASET ANALYSIS & OPTIMIZATION");
    console.log("=".repeat(60) + "\n");

    // 1. Data Overview
    console.log("1️⃣  DATA OVERVIEW");
    let result = await client.query(
      "SELECT COUNT(*) as total, COUNT(CASE WHEN survived=true THEN 1 END) as survived, COUNT(CASE WHEN survived=false THEN 1 END) as perished FROM titanic_passenger"
    );
    console.table(result.rows);

    // 2. Survival by Passenger Class
    console.log("\n2️⃣  SURVIVAL RATE BY CLASS");
    result = await client.query(`
      SELECT pclass, 
             COUNT(*) as total,
             COUNT(CASE WHEN survived=true THEN 1 END) as survived,
             ROUND(100.0 * COUNT(CASE WHEN survived=true THEN 1 END) / COUNT(*), 1) as survival_rate
      FROM titanic_passenger
      GROUP BY pclass
      ORDER BY pclass
    `);
    console.table(result.rows);

    // 3. Survival by Sex
    console.log("\n3️⃣  SURVIVAL RATE BY SEX");
    result = await client.query(`
      SELECT sex,
             COUNT(*) as total,
             COUNT(CASE WHEN survived=true THEN 1 END) as survived,
             ROUND(100.0 * COUNT(CASE WHEN survived=true THEN 1 END) / COUNT(*), 1) as survival_rate
      FROM titanic_passenger
      WHERE sex IS NOT NULL
      GROUP BY sex
    `);
    console.table(result.rows);

    // 4. Average Fare by Class
    console.log("\n4️⃣  AVERAGE FARE BY CLASS");
    result = await client.query(`
      SELECT pclass,
             COUNT(*) as passengers,
             ROUND(AVG(fare), 2) as avg_fare,
             ROUND(MIN(fare), 2) as min_fare,
             ROUND(MAX(fare), 2) as max_fare
      FROM titanic_passenger
      WHERE fare > 0
      GROUP BY pclass
      ORDER BY pclass
    `);
    console.table(result.rows);

    // 5. Age Statistics
    console.log("\n5️⃣  AGE STATISTICS");
    result = await client.query(`
      SELECT COUNT(*) as total_records,
             COUNT(age) as non_null_age,
             ROUND(100.0 * COUNT(age) / COUNT(*), 1) as age_completeness_percent,
             ROUND(AVG(age), 1) as avg_age,
             ROUND(MIN(age), 1) as min_age,
             ROUND(MAX(age), 1) as max_age
      FROM titanic_passenger
    `);
    console.table(result.rows);

    // 6. Performance: Query WITHOUT index optimization
    console.log(
      "\n6️⃣  PERFORMANCE: Query by Passenger Class (EXPLAIN ANALYZE)"
    );
    result = await client.query(`
      EXPLAIN ANALYZE 
      SELECT * FROM titanic_passenger WHERE pclass = 1 LIMIT 10
    `);
    console.log("Execution Plan (WITH index optimization):");
    result.rows.slice(0, 5).forEach((r) => console.log("  " + r["QUERY PLAN"]));

    // 7. Optimization: Create View
    console.log("\n7️⃣  OPTIMIZATION: Creating View");
    await client.query(`
      CREATE OR REPLACE VIEW v_titanic_summary AS
      SELECT pclass, sex, survived, COUNT(*) as count
      FROM titanic_passenger
      GROUP BY pclass, sex, survived
    `);
    console.log("✅ View created: v_titanic_summary");

    // 8. Query using view
    console.log("\n8️⃣  QUERY USING VIEW (Optimized)");
    result = await client.query(
      "SELECT * FROM v_titanic_summary ORDER BY pclass, count DESC"
    );
    console.table(result.rows.slice(0, 8));

    console.log("\n" + "=".repeat(60));
    console.log("✅ ANALYSIS COMPLETE");
    console.log("=".repeat(60) + "\n");

    await client.end();
  } catch (err) {
    console.error("Error:", err.message);
  }
})();
