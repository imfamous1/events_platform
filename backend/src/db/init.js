import fs from "node:fs/promises";
import path from "node:path";
import sqlite3 from "sqlite3";

sqlite3.verbose();

const seedEvents = [
  {
    id: "creative-leadership-summit",
    slug: "creative-leadership-summit",
    title: "Creative Leadership Summit",
    category: "conference",
    format: "in-person",
  },
  {
    id: "global-saas-expo",
    slug: "global-saas-expo",
    title: "Global SaaS Expo",
    category: "conference",
    format: "virtual",
  },
  {
    id: "product-design-jam",
    slug: "product-design-jam",
    title: "Product Design Jam",
    category: "workshop",
    format: "hybrid",
  },
  {
    id: "harmony-weekend-festival",
    slug: "harmony-weekend-festival",
    title: "Harmony Weekend Festival",
    category: "festival",
    format: "in-person",
  },
];

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function runCallback(error) {
      if (error) return reject(error);
      return resolve(this);
    });
  });
}

export function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) return reject(error);
      return resolve(row);
    });
  });
}

export async function initDatabase(dbFilePath) {
  const absolutePath = path.resolve(dbFilePath);
  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  const schemaPath = path.join(process.cwd(), "src", "db", "schema.sql");
  const schema = await fs.readFile(schemaPath, "utf-8");

  const db = await new Promise((resolve, reject) => {
    const connection = new sqlite3.Database(absolutePath, (error) => {
      if (error) return reject(error);
      return resolve(connection);
    });
  });

  await run(db, "PRAGMA foreign_keys = ON");
  await new Promise((resolve, reject) => {
    db.exec(schema, (error) => {
      if (error) return reject(error);
      return resolve();
    });
  });

  for (const event of seedEvents) {
    await run(
      db,
      `INSERT INTO events (id, slug, title, category, format)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         slug = excluded.slug,
         title = excluded.title,
         category = excluded.category,
         format = excluded.format,
         updated_at = CURRENT_TIMESTAMP`,
      [event.id, event.slug, event.title, event.category, event.format],
    );
  }

  return db;
}

export { run };
