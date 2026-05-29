import { Router } from "express";
import Category from "../models/Category.js";
import { generateUniqueSlug } from "../utils/slug.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// Public routes
router.get("/", async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

router.get("/:id", async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found" });
  res.json(category);
});

// Admin routes
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const finalSlug = await generateUniqueSlug(Category, slug || name);
    const created = await Category.create({ name, slug: finalSlug, description });
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const finalSlug = await generateUniqueSlug(Category, slug || name, req.params.id);
    const updated = await Category.findByIdAndUpdate(
      req.params.id, 
      { name, slug: finalSlug, description }, 
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Category not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Category not found" });
  res.json({ ok: true });
});

export default router;
