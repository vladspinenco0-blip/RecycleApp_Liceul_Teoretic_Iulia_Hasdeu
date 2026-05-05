const fs = require("fs");
const path = require("path");
const { createSeedData } = require("./seed-data");

const dbFile = path.join(__dirname, "..", "data", "db.json");

fs.writeFileSync(dbFile, JSON.stringify(createSeedData(), null, 2));
console.log("Demo database reset.");
