// scripts/seed_data.js
const { Client } = require("pg");
const fs = require("fs");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

(async () => {
  try {
    await client.connect();
    console.log("Reading seed.sql...");

    const seedSql = fs.readFileSync("./sql/seed.sql", "utf8");

    console.log("Loading sample data...");
    await client.query(seedSql);

    console.log("✅ Seed data loaded successfully!");
    await client.end();
  } catch (err) {
    console.error("❌ Error loading seed data:", err.message);
    process.exit(1);
  }
})();
