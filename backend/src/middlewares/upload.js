import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

console.log("Cloudinary Configuration Check:");
console.log("- Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME ? "Found" : "Missing");
console.log("- API Key:", process.env.CLOUDINARY_API_KEY ? "Found" : "Missing");
console.log("- API Secret:", process.env.CLOUDINARY_API_SECRET ? "Found" : "Missing");

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer storage for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: "ecommerce_products",
      allowedFormats: ["jpg", "jpeg", "png", "gif"],
      transformation: [{ width: 500, height: 500, crop: "limit" }]
    };
  }
});

// Create the multer instance
const upload = multer({ storage: storage });

export default upload;
