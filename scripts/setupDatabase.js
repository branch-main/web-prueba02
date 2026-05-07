import fs from "fs/promises";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const schema = await fs.readFile("database/schema.sql", "utf8");

const client = new pg.Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false }
});

try {
  await client.connect();
  await client.query(schema);
  console.log("Database schema applied successfully.");
} finally {
  await client.end();
}
