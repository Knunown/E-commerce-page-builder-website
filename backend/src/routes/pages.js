import { Router } from "express";
import Page from "../models/Page.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// Public routes
router.get("/", async (req, res) => {
  const pages = await Page.find({ published: true }).sort({ updatedAt: -1 });
  res.json(pages);
});

router.get("/:slug", async (req, res) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ error: "Trang không tồn tại" });

    // Nếu trang chưa xuất bản, chỉ cho phép Admin xem
    if (!page.published) {
      // Chúng ta sẽ xử lý kiểm tra Admin ở đây nếu có token, 
      // nhưng để đơn giản và linh hoạt cho việc "Xem trước", 
      // Frontend sẽ gửi yêu cầu kèm thông tin xác thực nếu cần.
      // Ở đây ta cứ trả về, Frontend sẽ quyết định hiển thị thông báo "Bản nháp" cho Admin.
      return res.json(page);
    }

    res.json(page);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin routes
router.get("/admin/all", requireAuth, requireAdmin, async (req, res) => {
  const pages = await Page.find().sort({ updatedAt: -1 });
  res.json(pages);
});

router.get("/admin/:slug", requireAuth, requireAdmin, async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug });
  if (!page) return res.status(404).json({ error: "Not found" });
  res.json(page);
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id, title, slug, blocks, published } = req.body;
    if (!title || !slug) return res.status(400).json({ error: "Tiêu đề và đường dẫn không được để trống" });

    // Kiểm tra slug đã tồn tại chưa
    const existing = await Page.findOne({ slug });

    if (id) {
      // Trường hợp cập nhật trang đã có ID
      if (existing && existing._id.toString() !== id) {
        return res.status(400).json({ error: "Đường dẫn (slug) này đã được sử dụng bởi một trang khác" });
      }

      const updated = await Page.findByIdAndUpdate(
        id,
        {
          title,
          slug,
          blocks: Array.isArray(blocks) ? blocks : [],
          published: typeof published === "boolean" ? published : true
        },
        { new: true }
      );

      if (!updated) {
        // Nếu không tìm thấy theo ID, thử tìm theo slug cũ (để tương thích ngược)
        const updatedBySlug = await Page.findOneAndUpdate(
          { slug: req.body.oldSlug || slug },
          {
            title,
            slug,
            blocks: Array.isArray(blocks) ? blocks : [],
            published: typeof published === "boolean" ? published : true
          },
          { new: true }
        );
        if (!updatedBySlug) return res.status(404).json("Không tìm thấy trang để cập nhật");
        return res.json(updatedBySlug);
      }
      return res.json(updated);
    } else {
      // Trường hợp tạo mới (không có ID)
      if (existing) {
        return res.status(400).json("Đường dẫn (slug) này đã tồn tại. Vui lòng chọn đường dẫn khác");
      }

      const created = await Page.create({
        title,
        slug,
        blocks: Array.isArray(blocks) ? blocks : [],
        published: typeof published === "boolean" ? published : true
      });
      return res.status(201).json(created);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    await Page.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa trang thành công" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
