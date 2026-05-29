import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";
import brandsRouter from "./routes/brands.js";
import usersRouter from "./routes/users.js";
import pagesRouter from "./routes/pages.js";
import authRouter from "./routes/auth.js";
import uploadRouter from "./routes/upload.js";
import messagesRouter from "./routes/messages.js";
import menusRouter from "./routes/menus.js";
import profileRouter from "./routes/profile.js";
import Product from "./models/Product.js";
import Category from "./models/Category.js";
import { initSocketIO } from "./socket/socket.js";
import { initCleanupCron } from "./cron/cleanup.js";

const app = express();
const httpServer = createServer(app);

initSocketIO(httpServer);

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/brands", brandsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/users", usersRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/pages", pagesRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/menus", menusRouter);
app.use("/api/profile", profileRouter);

const PORT = process.env.PORT || 4000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ecommerce";

async function start() {
  await mongoose.connect(MONGODB_URI, { dbName: "ecommerce" });

  const count = await Product.countDocuments();
  if (count === 0) {
    let category = await Category.findOne({ name: "General" });
    if (!category) {
      category = await Category.create({
        name: "General",
        slug: "general",
        description: "General category"
      });
    }

    await Product.insertMany([
      {
        name: "Sample T-Shirt",
        description: "Cotton T-Shirt in multiple colors",
        price: 19.99,
        category: category._id,
        imageUrl:
          "https://images.unsplash.com/photo-1520974735194-85d0a5298aab?w=800&q=80",
        slug: "sample-tshirt"
      },
      {
        name: "Sample Sneakers",
        description: "Lightweight everyday sneakers",
        price: 59.99,
        category: category._id,
        imageUrl:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
        slug: "sample-sneakers"
      }
    ]);
  }

  initCleanupCron();

  httpServer.listen(PORT, () => {
    console.log(`API & Socket.IO listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});