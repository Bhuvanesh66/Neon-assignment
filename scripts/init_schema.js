const { Client } = require("pg");
const fs = require("fs");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function runSchema() {
  try {
    await client.connect();
    console.log("✅ Connected to database");

    const schemaSQL = fs.readFileSync("./sql/titanic_schema.sql", "utf8");

    await client.query(schemaSQL);
    console.log("✅ Schema created successfully");

    await client.end();
  } catch (err) {
    console.error("❌ Error creating schema:", err.message);
    process.exit(1);
  }
}

runSchema();
