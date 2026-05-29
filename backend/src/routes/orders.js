import { Router } from "express";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router = Router();

// Authenticated user routes
router.get("/my-orders", requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("items.product", "name price imageUrl slug")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id/cancel", requireAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });

    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng hoặc bạn không có quyền." });
    }

    if (order.status === "pending") {
      order.status = "cancelled";
      await order.save();
      return res.json({ message: "Đơn hàng đã được hủy thành công." });
    } else if (order.status === "processing") {
      return res.status(400).json({ error: "Đơn hàng đang được xử lý, không thể hủy trực tiếp. Vui lòng gửi yêu cầu hủy." });
    } else {
      return res.status(400).json({ error: `Không thể hủy đơn hàng ở trạng thái "${order.status}".` });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id/request-cancellation", requireAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    
    // Kiểm tra giới hạn 100 ký tự
    if (reason && reason.length > 100) {
      return res.status(400).json({ error: "Lý do hủy không được vượt quá 100 ký tự." });
    }

    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });

    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng hoặc bạn không có quyền." });
    }

    if (order.status === "processing") {
      if (order.cancellationStatus === "rejected") {
        return res.status(400).json({ error: "Yêu cầu hủy đơn của bạn đã bị từ chối trước đó và không thể gửi lại." });
      }
      order.cancellationRequested = true;
      order.cancellationStatus = "pending";
      order.cancellationReason = reason || "Không có lý do cụ thể.";
      await order.save();
      return res.json({ message: "Yêu cầu hủy đơn hàng đã được gửi. Vui lòng đợi Admin phản hồi." });
    } else {
      return res.status(400).json({ error: `Không thể yêu cầu hủy đơn hàng ở trạng thái "${order.status}".` });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin routes
router.get("/analytics/summary", requireAuth, requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [stats, totalUsers, totalProducts] = await Promise.all([
      Order.aggregate([
        {
          $facet: {
            total: [
              { $match: { status: "delivered" }},
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  itemsSold: {
                    $sum: { $sum: "$items.quantity" }
                  }
                }
              }
            ],
            daily: [
              { $match: { createdAt: { $gte: startOfToday }, status: "delivered"} },
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  itemsSold: {
                    $sum: { $sum: "$items.quantity" }
                  }
                }
              }
            ],
            weekly: [
              { $match: { createdAt: { $gte: startOfWeek }, status: "delivered"} },
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  itemsSold: {
                    $sum: { $sum: "$items.quantity" }
                  }
                }
              }
            ],
            monthly: [
              { $match: { createdAt: { $gte: startOfMonth }, status: "delivered"} },
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  itemsSold: {
                    $sum: { $sum: "$items.quantity" }
                  }
                }
              }
            ],
            totalAll: [
              {
                $group: {
                  _id: null,
                  totalOrders: { $sum: 1 }
                }
              }
            ],
            cancelled: [
              { $match: { status: "cancelled" }},
              {
                $group: {
                  _id: null,
                  totalOrders: { $sum: 1 }
                }
              }
            ],
            delivered: [
              { $match: { status: "delivered" }},
              {
                $group: {
                  _id: null,
                  totalOrders: { $sum: 1 }
                }
              }
            ],
            totalCancelledItems: [
              { $match: { status: "cancelled" }},
              {
                $group: {
                  _id: null,
                  itemsCancelled: { $sum: { $sum: "$items.quantity" } }
                }
              }
            ],
            dailyCancelledItems: [
              { $match: { createdAt: { $gte: startOfToday }, status: "cancelled" } },
              {
                $group: {
                  _id: null,
                  itemsCancelled: { $sum: { $sum: "$items.quantity" } }
                }
              }
            ],
            weeklyCancelledItems: [
              { $match: { createdAt: { $gte: startOfWeek }, status: "cancelled" } },
              {
                $group: {
                  _id: null,
                  itemsCancelled: { $sum: { $sum: "$items.quantity" } }
                }
              }
            ],
            monthlyCancelledItems: [
              { $match: { createdAt: { $gte: startOfMonth }, status: "cancelled" } },
              {
                $group: {
                  _id: null,
                  itemsCancelled: { $sum: { $sum: "$items.quantity" } }
                }
              }
            ]
          }
        }
      ]),
      User.countDocuments(),
      Product.countDocuments()
    ]);

    
    const totalAllOrders = stats[0].totalAll[0]?.totalOrders || 0;
    const cancelledOrders = stats[0].cancelled[0]?.totalOrders || 0;
    const deliveredOrders = stats[0].delivered[0]?.totalOrders || 0;
    const preparingOrders = totalAllOrders - cancelledOrders - deliveredOrders;

    const result = {
      totalRevenue: stats[0].total[0]?.revenue || 0,
      totalItemsSold: stats[0].total[0]?.itemsSold || 0,
      dailyRevenue: stats[0].daily[0]?.revenue || 0,
      dailyItemsSold: stats[0].daily[0]?.itemsSold || 0,
      weeklyRevenue: stats[0].weekly[0]?.revenue || 0,
      weeklyItemsSold: stats[0].weekly[0]?.itemsSold || 0,
      monthlyRevenue: stats[0].monthly[0]?.revenue || 0,
      monthlyItemsSold: stats[0].monthly[0]?.itemsSold || 0,
      totalItemsCancelled: stats[0].totalCancelledItems[0]?.itemsCancelled || 0,
      dailyItemsCancelled: stats[0].dailyCancelledItems[0]?.itemsCancelled || 0,
      weeklyItemsCancelled: stats[0].weeklyCancelledItems[0]?.itemsCancelled || 0,
      monthlyItemsCancelled: stats[0].monthlyCancelledItems[0]?.itemsCancelled || 0,
      totalAll: totalAllOrders,
      cancelled: totalAllOrders > 0 ? (cancelledOrders / totalAllOrders) : 0,
      delivered: totalAllOrders > 0 ? (deliveredOrders / totalAllOrders) : 0,
      preparing: totalAllOrders > 0 ? (preparingOrders / totalAllOrders) : 0,
      totalUsers,
      totalProducts
    };

    console.log(result);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/analytics/charts", requireAuth, requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    
    // 1. Doanh thu 7 ngày gần nhất (biểu đồ tuần)
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weeklyData = await Order.aggregate([
      {
        $match: {
          status: "delivered",
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } },
      {
        $project: {
          _id: {
            $let: {
              vars: { dateParts: { $split: ["$_id", "-"] } },
              in: { $concat: [{ $arrayElemAt: ["$$dateParts", 2] }, "/", { $arrayElemAt: ["$$dateParts", 1] }] }
            }
          },
          revenue: 1
        }
      }
    ]);

    // 2. Doanh thu 12 tháng gần nhất (biểu đồ năm)
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const monthlyData = await Order.aggregate([
      {
        $match: {
          status: "delivered",
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } },
      {
        $project: {
          _id: {
            $let: {
              vars: { dateParts: { $split: ["$_id", "-"] } },
              in: { $concat: [{ $arrayElemAt: ["$$dateParts", 1] }, "/", { $arrayElemAt: ["$$dateParts", 0] }] }
            }
          },
          revenue: 1
        }
      }
    ]);

    // 3. Doanh thu theo năm (tất cả các năm)
    const yearlyData = await Order.aggregate([
      {
        $match: { status: "delivered" }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json({
      weekly: weeklyData,
      monthly: monthlyData,
      yearly: yearlyData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", requireAuth, requireAdmin, async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.product", "name price")
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.get("/:id", requireAuth, requireAdmin, async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate("items.product", "name price");
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

router.put("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status, reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (order.status === "delivered") {
      return res.status(400).json({ error: "Đơn hàng đã giao không thể thay đổi trạng thái." });
    }

    if (status === "cancelled") {
      if (!reason || !reason.trim()) {
        return res.status(400).json({ error: "Vui lòng nhập lý do hủy đơn hàng" });
      }
      if (reason.length > 70) {
        return res.status(400).json({ error: "Lý do hủy không được vượt quá 70 ký tự" });
      }
      order.cancellationReason = reason;
      order.cancellationResponse = reason; // Lưu vào response để User thấy được thông báo
      // Phân biệt: Nếu có yêu cầu từ khách thì là "approved", nếu Admin chủ động thì là "admin_cancelled"
      order.cancellationStatus = order.cancellationRequested ? "approved" : "admin_cancelled";
    }

    const oldStatus = order.status;
    order.status = status;

    // Logic xử lý kho hàng
    const stockStatuses = ["processing", "shipped", "delivered"];
    
    // Nếu chuyển sang trạng thái cần trừ kho và chưa từng trừ kho
    if (stockStatuses.includes(status) && !order.stockSubtracted) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { 
            countInStock: -item.quantity,
            soldCount: item.quantity
          }
        });
      }
      order.stockSubtracted = true;
    } 
    // Nếu chuyển sang trạng thái hủy và đã từng trừ kho trước đó
    else if (status === "cancelled" && order.stockSubtracted) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { 
            countInStock: item.quantity,
            soldCount: -item.quantity
          }
        });
      }
      order.stockSubtracted = false;
    }

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id/cancellation-response", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { approve, response } = req.body;
    
    if (response && response.length > 70) {
      return res.status(400).json({ error: "Phản hồi không được vượt quá 70 ký tự" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
    }

    if (!order.cancellationRequested) {
      return res.status(400).json({ error: "Đơn hàng này không có yêu cầu hủy." });
    }

    order.cancellationResponse = response;
    order.cancellationRequested = false;

    if (approve) {
      order.cancellationStatus = "approved";
      // Nếu duyệt hủy và đơn hàng đã từng trừ kho, cộng lại kho
      if (order.stockSubtracted) {
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { 
              countInStock: item.quantity,
              soldCount: -item.quantity
            }
          });
        }
        order.stockSubtracted = false;
      }
      order.status = "cancelled";
      await order.save();
      return res.json({ message: "Yêu cầu hủy đã được duyệt. Đơn hàng đã hủy và kho đã được hoàn lại." });
    } else {
      order.cancellationStatus = "rejected";
      await order.save();
      return res.json({ message: "Yêu cầu hủy đã bị từ chối." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress, paymentMethod, phone, note } = req.body;
    
    const created = await Order.create({
      user: req.user.id,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      phone, // We'll need to update the model to include phone/note if they're not there
      note
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
