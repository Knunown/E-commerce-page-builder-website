import { Router } from "express";
import upload from "../middlewares/upload.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import multer from "multer";

const router = Router();

// This endpoint is for admin to upload images for products, etc.
router.post(
  "/", 
  requireAuth, 
  requireAdmin, 
  (req, res) => {
    console.log("Upload request received");
    const uploader = upload.single("image");

    uploader(req, res, (err) => {
       if (err) {
         console.error("DEBUG - Full Upload Error:", err);
         
         let message = "An unknown error occurred during upload.";
         if (err.message) message = err.message;
         else if (typeof err === 'string') message = err;
         else if (err.error && err.error.message) message = err.error.message;
         else {
           try {
             message = JSON.stringify(err);
           } catch(e) {
             message = "Unserializable error object";
           }
         }

         if (err instanceof multer.MulterError) {
             message = `Multer error: ${err.message}`;
         }
         
         if (message.includes("Invalid Signature")) {
           message = "Cloudinary Error: Invalid Signature. Check your API Secret.";
         }
         
         if (message.includes("Must supply api_key")) {
           message = "Cloudinary Error: Must supply api_key. Check your .env file.";
         }

         return res.status(400).json({ 
           error: message,
           rawError: err,
           stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
       }

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded." });
      }

      res.status(201).json({ imageUrl: req.file.path });
    });
  }
);

export default router;
