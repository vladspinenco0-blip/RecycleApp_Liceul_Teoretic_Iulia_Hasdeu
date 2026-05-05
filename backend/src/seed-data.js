const seedData = {
  users: [
    {
      id: "user_demo",
      email: "demo@recycle.app",
      name: "Eco Friend",
      city: "Chisinau",
      streakDays: 12,
      currentPointsBalance: 90,
      totalPointsEarned: 476,
      pointsGoal: 500,
      joinedAt: "2026-03-01T09:00:00.000Z"
    }
  ],
  sessions: [],
  shops: [
    {
      id: "shop_1",
      name: "Linnela",
      type: "Grocery Store",
      address: "Str IDK-Where nr.1",
      hours: "8:00-22:00",
      color: "#E8001C",
      rewardText: "10 bonus points for each valid return"
    },
    {
      id: "shop_2",
      name: "Nr1",
      type: "Grocery Store",
      address: "Str IDK-There nr.2",
      hours: "8:00-22:00",
      color: "#FF6B00",
      rewardText: "5% discount on eco products"
    },
    {
      id: "shop_3",
      name: "Stapinul Mesei",
      type: "Coffee Shop",
      address: "Nr.3, Moscova Avenue",
      hours: "7:00-22:00",
      color: "#8B4513",
      rewardText: "Free reusable cup upgrade"
    },
    {
      id: "shop_4",
      name: "GreenMart",
      type: "Eco Store",
      address: "Str. Puskin nr.5",
      hours: "9:00-21:00",
      color: "#2D9B5A",
      rewardText: "Double points on Sundays"
    }
  ],
  recyclingPoints: [
    {
      id: "point_1",
      name: "Takwil",
      address: "Str. Sudureni, Chisinau",
      lat: 47.024,
      lng: 28.832,
      acceptedWasteTypes: ["plastic", "paper", "metal", "glass"]
    },
    {
      id: "point_2",
      name: "Park Alenb",
      address: "Str. Alenb, Chisinau",
      lat: 47.026,
      lng: 28.835,
      acceptedWasteTypes: ["plastic", "paper", "glass"]
    },
    {
      id: "point_3",
      name: "Residential R. Point",
      address: "Str. Valdescu, Chisinau",
      lat: 47.022,
      lng: 28.838,
      acceptedWasteTypes: ["plastic", "paper", "metal", "glass", "electronics"]
    }
  ],
  wasteCatalog: [
    {
      id: "plastic",
      name: "Plastic",
      icon: "water-outline",
      color: "#4ECDC4",
      binColor: "Yellow",
      pointsPerKg: 20,
      description: "PET bottles, detergent containers and most light packaging.",
      keywords: ["plastic", "pet", "bottle", "container", "packaging"],
      sortRule: "Rinse lightly, flatten bottles and remove excess liquid."
    },
    {
      id: "paper",
      name: "Cardboard",
      icon: "cube-outline",
      color: "#F4A261",
      binColor: "Blue",
      pointsPerKg: 10,
      description: "Boxes, cartons, paper bags and clean paper packaging.",
      keywords: ["paper", "cardboard", "box", "carton", "bag"],
      sortRule: "Keep it dry and fold large boxes to save space."
    },
    {
      id: "metal",
      name: "Metal",
      icon: "beer-outline",
      color: "#E76F51",
      binColor: "Yellow",
      pointsPerKg: 25,
      description: "Aluminium cans, food tins and small metal packaging.",
      keywords: ["metal", "can", "aluminium", "aluminum", "tin"],
      sortRule: "Empty and crush cans when possible."
    },
    {
      id: "glass",
      name: "Glass",
      icon: "wine-outline",
      color: "#2A9D8F",
      binColor: "Green",
      pointsPerKg: 15,
      description: "Glass bottles and jars without heavy contamination.",
      keywords: ["glass", "jar", "bottle"],
      sortRule: "Remove lids if possible and avoid mixing ceramics."
    },
    {
      id: "electronics",
      name: "Electronics",
      icon: "phone-portrait-outline",
      color: "#6C63FF",
      binColor: "Special collection",
      pointsPerKg: 40,
      description: "Old phones, cables, tablets and small gadgets.",
      keywords: ["electronics", "phone", "tablet", "charger", "cable", "gadget"],
      sortRule: "Deliver only to special collection points or partner stores."
    }
  ],
  recycledItems: [
    {
      id: "rec_1",
      userId: "user_demo",
      wasteTypeId: "plastic",
      weightKg: 2.5,
      pointsEarned: 50,
      pointId: "point_1",
      createdAt: "2026-04-26T10:15:00.000Z",
      source: "qr-scan"
    },
    {
      id: "rec_2",
      userId: "user_demo",
      wasteTypeId: "paper",
      weightKg: 1.0,
      pointsEarned: 10,
      pointId: "point_1",
      createdAt: "2026-04-23T08:10:00.000Z",
      source: "manual"
    },
    {
      id: "rec_3",
      userId: "user_demo",
      wasteTypeId: "metal",
      weightKg: 0.5,
      pointsEarned: 13,
      pointId: "point_2",
      createdAt: "2026-04-21T17:45:00.000Z",
      source: "qr-scan"
    },
    {
      id: "rec_4",
      userId: "user_demo",
      wasteTypeId: "glass",
      weightKg: 3.0,
      pointsEarned: 45,
      pointId: "point_2",
      createdAt: "2026-04-14T11:00:00.000Z",
      source: "manual"
    },
    {
      id: "rec_5",
      userId: "user_demo",
      wasteTypeId: "electronics",
      weightKg: 2.0,
      pointsEarned: 80,
      pointId: "point_3",
      createdAt: "2026-04-10T12:30:00.000Z",
      source: "partner-store"
    },
    {
      id: "rec_6",
      userId: "user_demo",
      wasteTypeId: "electronics",
      weightKg: 1.2,
      pointsEarned: 48,
      pointId: "point_3",
      createdAt: "2026-03-10T12:10:00.000Z",
      source: "partner-store"
    },
    {
      id: "rec_7",
      userId: "user_demo",
      wasteTypeId: "plastic",
      weightKg: 4.0,
      pointsEarned: 80,
      pointId: "point_3",
      createdAt: "2026-02-18T10:00:00.000Z",
      source: "qr-scan"
    },
    {
      id: "rec_8",
      userId: "user_demo",
      wasteTypeId: "paper",
      weightKg: 6.0,
      pointsEarned: 60,
      pointId: "point_2",
      createdAt: "2025-11-07T09:00:00.000Z",
      source: "manual"
    },
    {
      id: "rec_9",
      userId: "user_demo",
      wasteTypeId: "metal",
      weightKg: 3.5,
      pointsEarned: 88,
      pointId: "point_1",
      createdAt: "2025-08-16T09:00:00.000Z",
      source: "qr-scan"
    },
    {
      id: "rec_10",
      userId: "user_demo",
      wasteTypeId: "glass",
      weightKg: 1.5,
      pointsEarned: 23,
      pointId: "point_1",
      createdAt: "2024-12-10T10:30:00.000Z",
      source: "manual"
    },
    {
      id: "rec_11",
      userId: "user_demo",
      wasteTypeId: "electronics",
      weightKg: 2.0,
      pointsEarned: 80,
      pointId: "point_3",
      createdAt: "2024-05-14T15:00:00.000Z",
      source: "partner-store"
    }
  ]
};

function createSeedData() {
  return JSON.parse(JSON.stringify(seedData));
}

module.exports = {
  createSeedData
};
