const { Client } = require("pg");
const fs = require("fs");
const csv = require("csv-parser");
const { createWriteStream } = require("fs");
require("dotenv").config();

const client = new Client({ connectionString: process.env.DATABASE_URL });
let logStream = createWriteStream("etl/titanic_etl.log", { flags: "w" });

function log(message) {
  const timestamp = new Date().toISOString();
  const msg = `[${timestamp}] ${message}`;
  console.log(msg);
  logStream.write(msg + "\n");
}

async function extractCSV(filepath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(filepath)
      .pipe(csv())
      .on("data", (data) => rows.push(data))
      .on("end", () => {
        log(`✅ EXTRACT: Extracted ${rows.length} rows from Titanic dataset`);
        resolve(rows);
      })
      .on("error", reject);
  });
}

function transformData(rows) {
  log("🔄 TRANSFORM: Starting Titanic data transformation...");

  const passengers = [];
  let skipped = 0;
  let missingAge = 0;
  let missingCabin = 0;
  let missingEmbarked = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    try {
      const passengerId = parseInt(row.PassengerId);
      const survived =
        row.Survived === "1" ? true : row.Survived === "0" ? false : null;
      const pclass = parseInt(row.Pclass);
      const name = row.Name ? row.Name.trim() : "";
      const sex = row.Sex ? row.Sex.toLowerCase().trim() : "";
      const age = row.Age ? parseFloat(row.Age) : null;
      const sibsp = parseInt(row.SibSp) || 0;
      const parch = parseInt(row.Parch) || 0;
      const ticket = row.Ticket ? row.Ticket.trim() : "";
      const fare = row.Fare ? parseFloat(row.Fare) : null;
      const cabin = row.Cabin ? row.Cabin.trim() : null;
      const embarked = row.Embarked ? row.Embarked.trim() : null;

      if (!passengerId || !name || !sex || !pclass) {
        skipped++;
        continue;
      }

      if (pclass < 1 || pclass > 3) {
        skipped++;
        continue;
      }

      if (age === null || age === "") missingAge++;
      if (!cabin) missingCabin++;
      if (!embarked) missingEmbarked++;

      passengers.push([
        survived,
        pclass,
        name,
        sex,
        age,
        sibsp,
        parch,
        ticket,
        fare,
        cabin,
        embarked,
      ]);
    } catch (err) {
      skipped++;
    }
  }

  log(`\n📊 TRANSFORM SUMMARY:`);
  log(`✅ Valid records: ${passengers.length}`);
  log(`⚠️  Skipped records: ${skipped}`);
  log(`📌 Data quality issues:`);
  log(`   - Missing Age values: ${missingAge}`);
  log(`   - Missing Cabin values: ${missingCabin}`);
  log(`   - Missing Embarked values: ${missingEmbarked}`);
  log(
    `✅ Survival distribution: ${
      passengers.filter((p) => p[0] === true).length
    } survived, ${passengers.filter((p) => p[0] === false).length} perished`
  );

  return passengers;
}

// CHUNKED INSERT - RELIABLE
async function loadToDatabase(passengers) {
  try {
    await client.connect();
    log("✅ LOAD: Connected to database");

    const CHUNK_SIZE = 100; // Insert 100 at a time
    let inserted = 0;

    for (let i = 0; i < passengers.length; i += CHUNK_SIZE) {
      const chunk = passengers.slice(i, i + CHUNK_SIZE);

      try {
        const values = [];
        const placeholders = [];
        let paramCount = 1;

        for (const p of chunk) {
          placeholders.push(
            `($${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++}, $${paramCount++})`
          );
          values.push(...p);
        }

        const query = `
          INSERT INTO titanic_passenger (survived, pclass, name, sex, age, sibsp, parch, ticket, fare, cabin, embarked)
          VALUES ${placeholders.join(",")}
          ON CONFLICT DO NOTHING
        `;

        const result = await client.query(query, values);
        inserted += result.rowCount;

        log(
          `📤 LOAD: Inserted batch ${Math.floor(i / CHUNK_SIZE) + 1} (${
            result.rowCount
          } rows) - Total: ${inserted}/${passengers.length}`
        );
      } catch (err) {
        log(
          `⚠️  LOAD: Error in batch ${Math.floor(i / CHUNK_SIZE) + 1}: ${
            err.message
          }`
        );
      }
    }

    log(`✅ LOAD: Total ${inserted} passengers inserted`);
    await client.end();
  } catch (err) {
    log(`❌ LOAD: Database error: ${err.message}`);
    console.error(err);
  }
}

async function runETL() {
  log("═══════════════════════════════════════════════════════════");
  log("🚀 ETL PIPELINE: TITANIC DATASET (CHUNKED MODE)");
  log("═══════════════════════════════════════════════════════════");
  log(`Start Time: ${new Date().toISOString()}\n`);

  try {
    const rawRows = await extractCSV("./data/titanic.csv");
    log("");

    const passengers = transformData(rawRows);
    log("");

    await loadToDatabase(passengers);
    log("");

    log("═══════════════════════════════════════════════════════════");
    log("✅ ETL PIPELINE COMPLETE - TITANIC DATA LOADED");
    log(`End Time: ${new Date().toISOString()}`);
    log("═══════════════════════════════════════════════════════════");
  } catch (err) {
    log(`❌ ETL PIPELINE FAILED: ${err.message}`);
  }

  logStream.end();
}

runETL();
