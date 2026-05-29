import cron from "node-cron";
import User from "../models/User.js";

/**
 * Cron job chạy mỗi giờ để dọn dẹp các tài khoản chưa xác minh
 * Xóa các tài khoản có emailVerified = false và được tạo trước đó hơn 1 tiếng
 */
export const initCleanupCron = () => {
  // Chạy vào phút thứ 0 của mỗi giờ (0 * * * *)
  cron.schedule("0 * * * *", async () => {
    try {
      console.log("--- Bắt đầu dọn dẹp tài khoản chưa xác minh ---");
      
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const result = await User.deleteMany({
        emailVerified: false,
        createdAt: { $lt: oneHourAgo }
      });
      
      if (result.deletedCount > 0) {
        console.log(`Đã xóa ${result.deletedCount} tài khoản chưa xác minh quá hạn.`);
      } else {
        console.log("Không có tài khoản nào cần dọn dẹp.");
      }
      
      console.log("--- Kết thúc dọn dẹp ---");
    } catch (error) {
      console.error("Lỗi khi chạy Cron Job dọn dẹp User:", error);
    }
  });
  
  console.log("Cron Job dọn dẹp tài khoản (1 giờ) đã được khởi tạo.");
};
