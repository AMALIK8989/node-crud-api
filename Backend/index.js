import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db/db.js";
import { UserModel } from "./models/user.js";

import userRoutes from "./routes/routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:5177",
  "http://localhost:5178",
  "http://localhost:5179",
  "http://localhost:5180",
  "http://localhost:5181",
  "http://localhost:5182",
  "http://localhost:5183",
  "http://localhost:5184",
  "http://localhost:5185",
  "http://localhost:5186",
  "http://localhost:5187",
  "http://localhost:5188",
  "http://localhost:5189",
  "http://localhost:5190",
  "http://localhost:5191",
  "http://localhost:5192",
  "http://localhost:5193",
  "http://localhost:5194",
  "http://localhost:5195"
];

console.log("⭐ Allowed CORS origins:", allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"], // ← Important
  })
);

// Use routes
app.use("/api", userRoutes);

app.get("/", (req, res) => {
  res.send("API running…");
});


(async () => {
  try {
   
    await UserModel.createTable();


await UserModel.addColumn("role", "VARCHAR(50) DEFAULT 'user'");
await UserModel.addColumn("deleted_at", "TIMESTAMP NULL DEFAULT NULL");
await UserModel.modifyColumn("name", "VARCHAR(500) NOT NULL");

    console.log("✅ Database setup complete");
  } catch (err) {
    console.error("❌ Database setup failed:", err);
  }
})();

app.listen(PORT, () => {
  console.log(`🚀 Todo API running at http://localhost:${PORT}`);
});
