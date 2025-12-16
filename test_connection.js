const { Client } = require("pg");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

(async () => {
  try {
    await client.connect();
    const res = await client.query("SELECT NOW();");
    console.log("✅ Connected to NeonDB!");
    console.log("Current timestamp:", res.rows[0]);
    await client.end();
  } catch (err) {
    console.error("❌ Connection failed:", err.message);
  }
})();
