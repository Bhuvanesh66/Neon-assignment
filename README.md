# Software Engineering Intern Assignment (Backend)

## Overview

This project demonstrates the migration of Google Sheets-driven workflows to a PostgreSQL/NeonDB infrastructure with automated ETL pipelines, Google App Script integration, and interactive dashboards. The goal is to build a fully functional, demonstrable, and interactive system for data management, including environment setup, data audit, database design, ETL processes, SQL optimization, automation scripts, and documentation.

The project is structured around the following key components:

- **Database**: PostgreSQL/NeonDB for data storage.
- **ETL Pipeline**: Automated extraction, transformation, and loading from Google Sheets and CSV files.
- **Scripts**: Node.js-based scripts for database operations, ETL, and verification.
- **SQL**: Schema, queries, views, and stored procedures.
- **Automation**: Google App Script for auto-registration workflows.

All deliverables are fully functional and include logging, error handling, and validation.

## Project Structure

```
.
├── README.md                 # Project documentation
├── package.json              # Node.js dependencies
├── test_connection.js        # Database connection test script
├── data/                     # Data files (CSV, etc.)
│   ├── messy.csv
│   └── titanic.csv
├── etl/                      # ETL pipeline scripts
│   ├── etl_titanic.js
│   ├── etl.js
│   └── ...
├── scripts/                  # Utility scripts
│   ├── init_schema.js
│   ├── run_sql_tasks.js
│   ├── seed_data.js
│   ├── titanic_analysis.js
│   └── verify_etl.js
└── sql/                      # SQL files
    ├── procedures.sql
    ├── queries.sql
    ├── schema.sql
    ├── seed.sql
    ├── titanic_schema.sql
    └── views.sql
```

## Prerequisites

- Node.js (v14 or higher)
- NeonDB account and cluster (free-tier)
- Google Cloud Project with Google Sheets API enabled
- Git and GitHub repository
- Optional: pgAdmin/TablePlus for database management

## Setup Instructions

1. **Clone the Repository**:

   ```bash
   git clone <your-github-repo-url>
   cd neon-assignment
   ```

2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Environment Configuration**:

   - Create a `.env` file in the root directory with your NeonDB credentials and Google API keys.
   - Example:
     ```
     NEONDB_HOST=your-host.neon.tech
     NEONDB_USER=your-username
     NEONDB_PASSWORD=your-password
     NEONDB_DATABASE=neondb
     GOOGLE_SHEETS_API_KEY=your-api-key
     ```

4. **Database Setup**:

   - Run the schema initialization script:
     ```bash
     node scripts/init_schema.js
     ```
   - Seed the database:
     ```bash
     node scripts/seed_data.js
     ```

5. **Test Connection**:
   ```bash
   node test_connection.js
   ```
   Expected output: `"Connected to PostgreSQL/NeonDB"`

## Tasks and Deliverables

### Task 1: Environment Setup & Tools

- **Objective**: Set up the full development environment.
- **Requirements**: NeonDB cluster, Node.js, Git, Google Cloud Project.
- **Deliverables**:
  - NeonDB connection screenshot.
  - Test script output confirming connection.
- **Files**: `test_connection.js`, `.env` (not committed).

### Task 2: Data Audit & Assessment

- **Objective**: Analyze provided datasets for migration.
- **Datasets**: Messy Google Sheets, Titanic CSV, and other public datasets.
- **Deliverables**:
  - Entity-attribute-relationship table.
  - Column mapping document.
  - Screenshots of data issues.
- **Files**: `data/messy.csv`, `data/titanic.csv`.

### Task 3: Database Design & ER Diagram

- **Objective**: Design a normalized database schema.
- **Steps**:
  - Identified entities: Students, Departments, Courses, Enrollments.
  - Relationships: 1:N (Department-Course), N:M (Student-Course via Enrollment).
  - Constraints: Primary keys, foreign keys, unique constraints.
  - Normalized to 3NF.
  - Indexes for performance.
- **Deliverables**:
  - ER Diagram (link to Draw.io/Lucidchart).
  - SQL scripts: `sql/schema.sql`, `sql/seed.sql`.
- **Files**: `sql/schema.sql`, `sql/seed.sql`, `sql/titanic_schema.sql`.

### Task 4: ETL / Data Migration Pipeline

- **Objective**: Build ETL pipeline for Google Sheets → NeonDB.
- **Steps**:
  - Extract from CSV/Sheets.
  - Transform: Deduplicate, validate, normalize.
  - Load into database with logging.
- **Deliverables**:
  - ETL scripts: `etl/etl.js`, `etl/etl_titanic.js`.
  - Logs and validation reports.
- **Run ETL**:
  ```bash
  node etl/etl.js
  node etl/etl_titanic.js
  ```

### Task 5: SQL Development & Optimization

- **Objective**: Write optimized SQL queries, views, and procedures.
- **Features**:
  - Aggregations, JOINs, reports.
  - Views and stored procedures.
  - Query optimization with EXPLAIN/ANALYZE.
- **Deliverables**:
  - SQL files: `sql/queries.sql`, `sql/views.sql`, `sql/procedures.sql`.
  - Query results and performance metrics.
- **Run SQL Tasks**:
  ```bash
  node scripts/run_sql_tasks.js
  ```

### Task 6: Google App Script Automation

- **Objective**: Automate Google Sheets workflows.
- **Features**:
  - Validate new entries.
  - Auto-insert into NeonDB.
  - Notifications for invalid data.
- **Deliverables**:
  - Google App Script project link.
  - Screenshots of automation runs.
- **Note**: Script code is hosted on Google Apps Script; integration via API.

### Task 7: Public Dataset Practice & Optimizations

- **Objective**: Apply ETL to real-world datasets.
- **Datasets**: Titanic and other public CSVs.
- **Features**:
  - ETL runs, optimizations (indexes, views).
  - Stored procedures for operations.
- **Deliverables**:
  - Analysis script: `scripts/titanic_analysis.js`.
  - Benchmarks and verification.
- **Run Analysis**:
  ```bash
  node scripts/titanic_analysis.js
  ```

### Task 8: Documentation

- **Objective**: Maintain technical documentation.
- **Structure**: As outlined in the assignment.
- **Deliverables**:
  - This README.md.
  - ERD, data dictionary, workflow diagrams.
  - Logs in `logs/` (if applicable).

### Task 9: Final Presentation

- **Objective**: Demonstrate all work.
- **Deliverables**:
  - Slide deck (link in Notion).
  - Links to working NeonDB and scripts.

## Running the Project

1. **Initialize Database**:

   ```bash
   node scripts/init_schema.js
   node scripts/seed_data.js
   ```

2. **Run ETL**:

   ```bash
   node etl/etl.js
   ```

3. **Execute Queries**:

   ```bash
   node scripts/run_sql_tasks.js
   ```

4. **Verify**:
   ```bash
   node scripts/verify_etl.js
   ```

## Challenges and Improvements

- **Challenges**: Handling messy data, API rate limits in Google Sheets, optimizing queries.
- **Improvements**: Add incremental ETL, more robust error handling, dashboard integration.

## License

This project is for educational purposes as part of the Software Engineering Intern Assignment.

## Contact

For questions, refer to the Notion pages linked in each task or contact the project maintainer.
