import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// All routes in this file are for admins
router.use(requireAuth, requireAdmin);

router.get("/", async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.post("/", async (req, res) => {
  try {
    const { password } = req.body;
    
    // Kiểm tra độ mạnh mật khẩu
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        error: "Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số!" 
      });
    }

    const created = await User.create(req.body);
    const user = created.toObject();
    delete user.password;
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, email, role, password, emailVerified, phone, address } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Kiểm tra độ mạnh mật khẩu nếu có thay đổi mật khẩu
    if (password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({ 
          error: "Mật khẩu phải có ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường và số!" 
        });
      }
      user.password = password;
    }

    user.name = name !== undefined ? name : user.name;
    user.email = email !== undefined ? email : user.email;
    user.role = role !== undefined ? role : user.role;
    user.emailVerified = emailVerified !== undefined ? emailVerified : user.emailVerified;
    user.phone = phone !== undefined ? phone : user.phone;
    user.address = address !== undefined ? address : user.address;
    
    const updated = await user.save();
    const result = updated.toObject();
    delete result.password;
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "User not found" });
  res.json({ ok: true });
});

export default router;
