import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure Cloudinary again to ensure it's available in this utility
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Deletes an image from Cloudinary given its URL.
 * @param {string} imageUrl - The full Cloudinary URL.
 * @returns {Promise<any>} - Cloudinary deletion result.
 */
export const deleteImageFromCloudinary = async (imageUrl) => {
  if (!imageUrl || !imageUrl.includes("cloudinary.com")) return null;

  try {
    // Cloudinary URL format: https://res.cloudinary.com/cloud_name/image/upload/v12345678/folder/public_id.jpg
    // We need: folder/public_id
    
    const parts = imageUrl.split("/");
    const uploadIndex = parts.indexOf("upload");
    
    if (uploadIndex === -1) return null;

    // Everything after the version (v12345678) or after 'upload' if version is missing
    let publicIdWithExtension = parts.slice(uploadIndex + 2).join("/");
    
    // If there's no version (unlikely but possible with some configs)
    if (parts[uploadIndex + 1] && !parts[uploadIndex + 1].startsWith("v")) {
        publicIdWithExtension = parts.slice(uploadIndex + 1).join("/");
    }

    // Remove file extension
    const publicId = publicIdWithExtension.split(".").slice(0, -1).join(".");
    
    console.log("Deleting Cloudinary public_id:", publicId);
    
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error("Error deleting image from Cloudinary:", error);
    return null;
  }
};
