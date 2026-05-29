import { Router } from "express";
import Menu from "../models/Menu.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// Public route to get active menu items
router.get("/", async (req, res) => {
  try {
    const menus = await Menu.find({ isActive: true }).sort({ order: 1 });
    
    // If no menus exist, create default ones
    if (menus.length === 0) {
      const defaultMenus = [
        { title: "TRANG CHỦ", url: "/", order: 1 },
        { title: "DANH MỤC ĐỒ CHƠI", url: "#", order: 2, isDropdown: true, dropdownType: "categories" },
        { title: "TẤT CẢ SẢN PHẨM", url: "/products", order: 3 }
      ];
      const created = await Menu.insertMany(defaultMenus);
      return res.json(created);
    }
    
    res.json(menus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin routes
router.get("/admin/all", requireAuth, requireAdmin, async (req, res) => {
  try {
    const menus = await Menu.find().sort({ order: 1 });
    res.json(menus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const menu = await Menu.create(req.body);
    res.status(201).json(menu);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!menu) return res.status(404).json({ error: "Menu not found" });
    res.json(menu);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) return res.status(404).json({ error: "Menu not found" });
    res.json({ message: "Menu deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
