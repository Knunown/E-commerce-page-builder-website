import jwt from "jsonwebtoken";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret_123";

/**
 * Middleware to check if the user is authenticated (has a valid token).
 * Attaches the decoded user payload to req.user.
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Không có quyền truy cập. Vui lòng đăng nhập." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
    req.user = decoded; // { id, role, iat, exp }
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn." });
  }
};

/**
 * Middleware to check if the authenticated user has the 'admin' role.
 * MUST be used AFTER requireAuth.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Không tìm thấy thông tin người dùng." });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Truy cập bị từ chối. Yêu cầu quyền Quản trị viên (Admin)." });
  }

  next();
};

/**
 * Middleware to check if the authenticated user has the 'editor' or 'admin' role.
 * MUST be used AFTER requireAuth.
 */
export const requireEditor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Không tìm thấy thông tin người dùng." });
  }

  if (req.user.role !== "admin" && req.user.role !== "editor") {
    return res.status(403).json({ message: "Truy cập bị từ chối. Yêu cầu quyền Biên tập viên (Editor) hoặc Quản trị viên (Admin)." });
  }

  next();
};
