import { Router } from "express";
import User from "../models/User.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

// Get current user profile
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update current user profile
router.put("/", requireAuth, async (req, res) => {
  try {
    const { name, phone, address, birthday, gender } = req.body;
    
    // Kiểm tra các trường bắt buộc không được để trống
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Họ và tên không được để trống" });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ message: "Số điện thoại không được để trống" });
    }
    if (!address || !address.trim()) {
      return res.status(400).json({ message: "Địa chỉ giao hàng không được để trống" });
    }

    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (birthday !== undefined) user.birthday = birthday;
    if (gender !== undefined) user.gender = gender;

    await user.save();
    
    const updatedUser = user.toObject();
    delete updatedUser.password;
    
    res.json({
      message: "Cập nhật thông tin cá nhân thành công",
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
