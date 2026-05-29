import { Router } from "express";
import Message from "../models/Message.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import { getChatAIResponse } from "../utils/gemini.js";

const router = Router();

router.post("/ai-chat", requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user.id;

    // 1. Lưu tin nhắn của người dùng (đánh dấu là AI chat)
    await Message.create({
      user: userId,
      sender: userId,
      senderModel: "User",
      content,
      isAI: true,
    });

    // 2. Gọi Gemini AI
    const aiData = await getChatAIResponse(content);

    // 3. Lưu tin nhắn của AI
    const aiMessage = await Message.create({
      user: userId,
      sender: userId,
      senderModel: "Admin",
      content: aiData.text || aiData,
      isAI: true,
      suggestedProducts: aiData.productSuggestions?.map(p => ({
        _id: p.id,
        name: p.name,
        price: p.price,
        imageUrl: p.imageUrl,
        slug: p.slug
      })) || [],
    });

    res.json(aiMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const { isAI } = req.query;
    const filter = { user: req.params.userId };
    
    // Nếu có query isAI thì mới lọc, không thì lấy tất cả (dành cho Admin)
    if (isAI !== undefined) {
      filter.isAI = isAI === "true";
    }
    
    const messages = await Message.find(filter).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const { content, senderModel, user } = req.body;
    const senderId = req.user.id;

    const message = await Message.create({
      user: user || senderId, // If Admin sends, 'user' is the recipient. If User sends, 'user' is themselves.
      sender: senderId,
      senderModel,
      content,
    });

    const populated = await message.populate("sender", "name email");

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id/read", requireAuth, async (req, res) => {
  try {
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/admin/all", requireAuth, requireAdmin, async (req, res) => {
  try {
    // Get latest message from each user (including AI chats)
    const messages = await Message.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$user",
          lastMessage: { $first: "$content" },
          lastTime: { $first: "$createdAt" },
          isAI: { $first: "$isAI" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "sender"
        }
      },
      { $unwind: "$sender" },
      {
        $project: {
          userId: "$_id",
          name: "$sender.name",
          email: "$sender.email",
          lastMessage: 1,
          lastTime: 1
        }
      },
      { $sort: { lastTime: -1 } }
    ]);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;