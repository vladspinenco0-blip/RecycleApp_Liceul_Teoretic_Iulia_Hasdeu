const fs = require("fs");
const path = require("path");
const { createSeedData } = require("./seed-data");

const DB_FILE = path.join(__dirname, "..", "data", "db.json");

function ensureDbFile() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(createSeedData(), null, 2));
  }
}

function readDb() {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw);
}

function writeDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  return db;
}

function updateDb(mutator) {
  const db = readDb();
  mutator(db);
  writeDb(db);
  return db;
}

module.exports = {
  readDb,
  writeDb,
  updateDb
};
