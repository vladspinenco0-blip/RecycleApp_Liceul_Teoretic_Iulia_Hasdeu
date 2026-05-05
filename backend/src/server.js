const http = require("http");
const crypto = require("crypto");
const { readDb, writeDb } = require("./db");

const PORT = Number(process.env.PORT || 4000);
const CO2_PER_KG = 0.15;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function sendNoContent(res) {
  res.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  });
  res.end();
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("Request body too large"));
      }
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    city: user.city,
    streakDays: user.streakDays,
    currentPointsBalance: user.currentPointsBalance,
    totalPointsEarned: user.totalPointsEarned,
    pointsGoal: user.pointsGoal,
    joinedAt: user.joinedAt
  };
}

function parseToken(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice("Bearer ".length).trim();
}

function requireUser(req, res, db) {
  const token = parseToken(req);
  if (!token) {
    sendJson(res, 401, { error: "Missing bearer token" });
    return null;
  }

  const session = db.sessions.find((item) => item.token === token);
  if (!session) {
    sendJson(res, 401, { error: "Invalid or expired session" });
    return null;
  }

  const user = db.users.find((item) => item.id === session.userId);
  if (!user) {
    sendJson(res, 401, { error: "User not found for this session" });
    return null;
  }

  return user;
}

function sanitizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function titleFromEmail(email) {
  const namePart = email.split("@")[0] || "User";
  return namePart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function roundNumber(value, digits = 2) {
  return Number(value.toFixed(digits));
}

function getMonthKey(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function isSameUtcDay(a, b) {
  return a.getUTCFullYear() === b.getUTCFullYear()
    && a.getUTCMonth() === b.getUTCMonth()
    && a.getUTCDate() === b.getUTCDate();
}

function getUserItems(db, userId) {
  return db.recycledItems
    .filter((item) => item.userId === userId)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
}

function getWasteTypeMap(db) {
  return new Map(db.wasteCatalog.map((item) => [item.id, item]));
}

function enrichRecycledItem(item, db) {
  const wasteType = db.wasteCatalog.find((entry) => entry.id === item.wasteTypeId);
  return {
    id: item.id,
    wasteTypeId: item.wasteTypeId,
    name: wasteType ? wasteType.name : item.wasteTypeId,
    icon: wasteType ? wasteType.icon : "leaf-outline",
    color: wasteType ? wasteType.color : "#2D9B5A",
    description: wasteType ? wasteType.description : "",
    sortRule: wasteType ? wasteType.sortRule : "",
    binColor: wasteType ? wasteType.binColor : "",
    weightKg: item.weightKg,
    pointsEarned: item.pointsEarned,
    pointId: item.pointId,
    createdAt: item.createdAt,
    source: item.source
  };
}

function sumWeights(items) {
  return roundNumber(items.reduce((total, item) => total + item.weightKg, 0));
}

function sumPoints(items) {
  return items.reduce((total, item) => total + item.pointsEarned, 0);
}

function buildHomePayload(user, db) {
  const userItems = getUserItems(db, user.id);
  const currentMonthKey = getMonthKey(new Date());
  const monthItems = userItems.filter((item) => getMonthKey(new Date(item.createdAt)) === currentMonthKey);
  const recentItems = userItems.slice(0, 3).map((item) => {
    const enriched = enrichRecycledItem(item, db);
    return {
      id: enriched.id,
      name: enriched.name,
      points: enriched.pointsEarned,
      icon: enriched.icon,
      weightKg: enriched.weightKg,
      createdAt: enriched.createdAt
    };
  });

  return {
    user: toPublicUser(user),
    pointsCard: {
      currentPoints: user.currentPointsBalance,
      maxPoints: user.pointsGoal,
      progress: roundNumber(user.currentPointsBalance / user.pointsGoal, 4),
      co2SavedKg: roundNumber(sumWeights(monthItems) * CO2_PER_KG),
      monthlyWeightKg: sumWeights(monthItems)
    },
    stats: {
      totalRecycledKg: sumWeights(userItems),
      totalScans: userItems.length,
      streakDays: user.streakDays
    },
    featuredShops: db.shops.slice(0, 2),
    recentItems
  };
}

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (value) => value * (Math.PI / 180);
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function formatDistance(distanceKm) {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${roundNumber(distanceKm, 1)} km`;
}

function buildRecyclingPointsPayload(db, query) {
  const lat = Number(query.searchParams.get("lat"));
  const lng = Number(query.searchParams.get("lng"));
  const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng);

  return db.recyclingPoints.map((point) => {
    const distanceKm = hasCoordinates
      ? haversineDistanceKm(lat, lng, point.lat, point.lng)
      : null;

    return {
      ...point,
      distanceKm: distanceKm === null ? null : roundNumber(distanceKm),
      distance: distanceKm === null ? "Unknown" : formatDistance(distanceKm)
    };
  }).sort((left, right) => {
    if (left.distanceKm === null && right.distanceKm === null) {
      return 0;
    }
    if (left.distanceKm === null) {
      return 1;
    }
    if (right.distanceKm === null) {
      return -1;
    }
    return left.distanceKm - right.distanceKm;
  });
}

function buildRecycledItemsPayload(user, db, period) {
  const now = new Date();
  const currentMonthKey = getMonthKey(now);
  const userItems = getUserItems(db, user.id);
  const filtered = period === "month"
    ? userItems.filter((item) => getMonthKey(new Date(item.createdAt)) === currentMonthKey)
    : userItems;

  return filtered.map((item, index) => {
    const enriched = enrichRecycledItem(item, db);
    return {
      ...enriched,
      starred: index === 0,
      kg: enriched.weightKg
    };
  });
}

function getPeriodItems(userItems, period) {
  const now = new Date();

  if (period === "weeks") {
    const start = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - 27,
      0,
      0,
      0
    ));
    return userItems.filter((item) => new Date(item.createdAt) >= start);
  }

  if (period === "months") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1, 0, 0, 0));
    return userItems.filter((item) => new Date(item.createdAt) >= start);
  }

  const start = new Date(Date.UTC(now.getUTCFullYear() - 5, 0, 1, 0, 0, 0));
  return userItems.filter((item) => new Date(item.createdAt) >= start);
}

function buildWeeklyBuckets(items) {
  const now = new Date();
  const labels = ["week 1", "week 2", "week 3", "week 4"];
  const bars = [0, 0, 0, 0];
  const area = [0, 0, 0, 0];

  items.forEach((item) => {
    const itemDate = new Date(item.createdAt);
    const diffDays = Math.floor((now - itemDate) / (1000 * 60 * 60 * 24));
    if (diffDays < 0 || diffDays >= 28) {
      return;
    }

    const bucketIndex = 3 - Math.floor(diffDays / 7);
    bars[bucketIndex] += item.pointsEarned;
    area[bucketIndex] += item.weightKg * CO2_PER_KG;
  });

  return {
    labels,
    bars: bars.map((value) => Math.max(0, Math.round(value))),
    area: area.map((value) => roundNumber(value))
  };
}

function buildMonthlyBuckets(items) {
  const now = new Date();
  const buckets = [];

  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    buckets.push({
      key: getMonthKey(date),
      label: MONTH_NAMES[date.getUTCMonth()],
      points: 0,
      co2: 0
    });
  }

  items.forEach((item) => {
    const monthKey = getMonthKey(new Date(item.createdAt));
    const bucket = buckets.find((entry) => entry.key === monthKey);
    if (!bucket) {
      return;
    }

    bucket.points += item.pointsEarned;
    bucket.co2 += item.weightKg * CO2_PER_KG;
  });

  return {
    labels: buckets.map((bucket) => bucket.label),
    bars: buckets.map((bucket) => Math.round(bucket.points)),
    area: buckets.map((bucket) => roundNumber(bucket.co2))
  };
}

function buildYearlyBuckets(items) {
  const now = new Date();
  const buckets = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const year = now.getUTCFullYear() - offset;
    buckets.push({
      key: String(year),
      label: String(year),
      points: 0,
      co2: 0
    });
  }

  items.forEach((item) => {
    const year = String(new Date(item.createdAt).getUTCFullYear());
    const bucket = buckets.find((entry) => entry.key === year);
    if (!bucket) {
      return;
    }

    bucket.points += item.pointsEarned;
    bucket.co2 += item.weightKg * CO2_PER_KG;
  });

  return {
    labels: buckets.map((bucket) => bucket.label),
    bars: buckets.map((bucket) => Math.round(bucket.points)),
    area: buckets.map((bucket) => roundNumber(bucket.co2))
  };
}

function buildPieData(items, db) {
  const wasteMap = getWasteTypeMap(db);
  const totals = new Map();

  items.forEach((item) => {
    const wasteType = wasteMap.get(item.wasteTypeId);
    const key = wasteType ? wasteType.name : item.wasteTypeId;
    totals.set(key, (totals.get(key) || 0) + item.weightKg);
  });

  const sorted = Array.from(totals.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3);

  if (!sorted.length) {
    return {
      labels: ["Plastic", "Paper", "Metal"],
      values: [0, 0, 0]
    };
  }

  while (sorted.length < 3) {
    sorted.push([`Other ${sorted.length + 1}`, 0]);
  }

  return {
    labels: sorted.map(([label]) => label),
    values: sorted.map(([, value]) => roundNumber(value))
  };
}

function buildImpactPayload(user, db, period) {
  const userItems = getUserItems(db, user.id);
  const periodItems = getPeriodItems(userItems, period);
  const bucketBuilder = period === "weeks"
    ? buildWeeklyBuckets
    : period === "months"
      ? buildMonthlyBuckets
      : buildYearlyBuckets;
  const buckets = bucketBuilder(periodItems);
  const pie = buildPieData(periodItems, db);

  return {
    period,
    bars: buckets.bars,
    labels: buckets.labels,
    area: buckets.area,
    pie: pie.values,
    pieLabels: pie.labels
  };
}

function searchWasteGuide(db, queryText) {
  const query = String(queryText || "").trim().toLowerCase();

  if (!query) {
    return db.wasteCatalog;
  }

  return db.wasteCatalog.filter((item) => {
    const haystack = [
      item.name,
      item.description,
      item.binColor,
      item.sortRule,
      ...item.keywords
    ].join(" ").toLowerCase();
    return haystack.includes(query);
  });
}

async function handleLogin(req, res, db) {
  const body = await readJsonBody(req);
  const email = sanitizeEmail(body.email);

  if (!isValidEmail(email)) {
    sendJson(res, 400, { error: "A valid email address is required" });
    return;
  }

  let user = db.users.find((entry) => entry.email === email);
  const isNewUser = !user;

  if (!user) {
    user = {
      id: `user_${crypto.randomUUID()}`,
      email,
      name: body.name ? String(body.name).trim() : titleFromEmail(email),
      city: "Chisinau",
      streakDays: 1,
      currentPointsBalance: 0,
      totalPointsEarned: 0,
      pointsGoal: 500,
      joinedAt: new Date().toISOString()
    };
    db.users.push(user);
  }

  const token = crypto.randomBytes(24).toString("hex");
  db.sessions.push({
    token,
    userId: user.id,
    createdAt: new Date().toISOString()
  });
  writeDb(db);

  sendJson(res, 200, {
    token,
    isNewUser,
    user: toPublicUser(user)
  });
}

async function handleProfileUpdate(req, res, db, user) {
  const body = await readJsonBody(req);

  if (typeof body.name === "string" && body.name.trim()) {
    user.name = body.name.trim();
  }

  if (typeof body.city === "string" && body.city.trim()) {
    user.city = body.city.trim();
  }

  if (Number.isFinite(Number(body.pointsGoal)) && Number(body.pointsGoal) > 0) {
    user.pointsGoal = Number(body.pointsGoal);
  }

  writeDb(db);
  sendJson(res, 200, { user: toPublicUser(user) });
}

async function handleScanCreate(req, res, db, user) {
  const body = await readJsonBody(req);
  const wasteTypeId = String(body.wasteTypeId || "").trim().toLowerCase();
  const weightKg = Number(body.weightKg);
  const pointId = String(body.pointId || "").trim();
  const source = String(body.source || "manual").trim();

  if (!wasteTypeId) {
    sendJson(res, 400, { error: "wasteTypeId is required" });
    return;
  }

  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    sendJson(res, 400, { error: "weightKg must be a positive number" });
    return;
  }

  const wasteType = db.wasteCatalog.find((item) => item.id === wasteTypeId);
  if (!wasteType) {
    sendJson(res, 404, { error: `Unknown waste type: ${wasteTypeId}` });
    return;
  }

  const point = db.recyclingPoints.find((item) => item.id === pointId);
  if (!point) {
    sendJson(res, 404, { error: `Unknown recycling point: ${pointId}` });
    return;
  }

  if (!point.acceptedWasteTypes.includes(wasteTypeId)) {
    sendJson(res, 400, { error: `${point.name} does not accept ${wasteType.name.toLowerCase()}` });
    return;
  }

  const scan = {
    id: `rec_${crypto.randomUUID()}`,
    userId: user.id,
    wasteTypeId,
    weightKg: roundNumber(weightKg),
    pointsEarned: Math.round(weightKg * wasteType.pointsPerKg),
    pointId,
    createdAt: new Date().toISOString(),
    source
  };

  db.recycledItems.push(scan);
  user.currentPointsBalance += scan.pointsEarned;
  user.totalPointsEarned += scan.pointsEarned;

  const userItems = getUserItems(db, user.id);
  const latestBeforeThisScan = userItems.find((item) => item.id !== scan.id);
  if (!latestBeforeThisScan) {
    user.streakDays = Math.max(1, user.streakDays);
  } else {
    const latestDate = new Date(latestBeforeThisScan.createdAt);
    const now = new Date(scan.createdAt);
    const diffDays = Math.floor((now - latestDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      user.streakDays = Math.max(1, user.streakDays);
    } else if (diffDays === 1) {
      user.streakDays += 1;
    } else {
      user.streakDays = 1;
    }
  }

  writeDb(db);

  sendJson(res, 201, {
    message: "Scan saved successfully",
    scan: enrichRecycledItem(scan, db),
    home: buildHomePayload(user, db)
  });
}

async function requestHandler(req, res) {
  if (req.method === "OPTIONS") {
    sendNoContent(res);
    return;
  }

  const db = readDb();
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const { pathname } = url;

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      sendJson(res, 200, {
        status: "ok",
        service: "recycle-app-backend",
        time: new Date().toISOString()
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/auth/login") {
      await handleLogin(req, res, db);
      return;
    }

    if (req.method === "POST" && pathname === "/api/auth/logout") {
      const token = parseToken(req);
      if (!token) {
        sendJson(res, 401, { error: "Missing bearer token" });
        return;
      }

      db.sessions = db.sessions.filter((session) => session.token !== token);
      writeDb(db);
      sendJson(res, 200, { message: "Logged out" });
      return;
    }

    if (req.method === "GET" && pathname === "/api/shops") {
      sendJson(res, 200, { shops: db.shops });
      return;
    }

    if (req.method === "GET" && pathname === "/api/recycling-points") {
      sendJson(res, 200, { points: buildRecyclingPointsPayload(db, url) });
      return;
    }

    if (req.method === "GET" && pathname === "/api/waste-guide/search") {
      sendJson(res, 200, {
        results: searchWasteGuide(db, url.searchParams.get("q"))
      });
      return;
    }

    const user = requireUser(req, res, db);
    if (!user) {
      return;
    }

    if (req.method === "GET" && pathname === "/api/me") {
      const userItems = getUserItems(db, user.id);
      const lastScanAt = userItems.length ? userItems[0].createdAt : null;
      sendJson(res, 200, {
        user: toPublicUser(user),
        totals: {
          recycledKg: sumWeights(userItems),
          co2SavedKg: roundNumber(sumWeights(userItems) * CO2_PER_KG),
          totalScans: userItems.length,
          lastScanAt
        }
      });
      return;
    }

    if (req.method === "PATCH" && pathname === "/api/me") {
      await handleProfileUpdate(req, res, db, user);
      return;
    }

    if (req.method === "GET" && pathname === "/api/home") {
      sendJson(res, 200, buildHomePayload(user, db));
      return;
    }

    if (req.method === "GET" && pathname === "/api/recycled-items") {
      const period = url.searchParams.get("period") === "month" ? "month" : "alltime";
      sendJson(res, 200, {
        period,
        items: buildRecycledItemsPayload(user, db, period)
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/impact") {
      const requestedPeriod = url.searchParams.get("period");
      const period = ["weeks", "months", "years"].includes(requestedPeriod)
        ? requestedPeriod
        : "weeks";
      sendJson(res, 200, buildImpactPayload(user, db, period));
      return;
    }

    if (req.method === "POST" && pathname === "/api/scans") {
      await handleScanCreate(req, res, db, user);
      return;
    }

    sendJson(res, 404, { error: "Route not found" });
  } catch (error) {
    sendJson(res, 500, {
      error: "Unexpected server error",
      details: error.message
    });
  }
}

function createServer() {
  return http.createServer(requestHandler);
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`Recycle backend running on http://localhost:${PORT}`);
  });
}

module.exports = {
  createServer
};
