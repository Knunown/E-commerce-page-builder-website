import { Router } from "express";
import Brand from "../models/Brand.js";
import { generateUniqueSlug } from "../utils/slug.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// Public routes
router.get("/", async (req, res) => {
  const brands = await Brand.find().sort({ name: 1 });
  res.json(brands);
});

router.get("/:id", async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) return res.status(404).json({ error: "Brand not found" });
  res.json(brand);
});

// Admin routes
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, logoUrl } = req.body;
    const finalSlug = await generateUniqueSlug(Brand, slug || name);
    const created = await Brand.create({ name, slug: finalSlug, logoUrl });
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, logoUrl } = req.body;
    const finalSlug = await generateUniqueSlug(Brand, slug || name, req.params.id);
    const updated = await Brand.findByIdAndUpdate(
      req.params.id, 
      { name, slug: finalSlug, logoUrl }, 
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Brand not found" });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  const deleted = await Brand.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Brand not found" });
  res.json({ ok: true });
});

export default router;
