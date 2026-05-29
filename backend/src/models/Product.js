import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  },
  { timestamps: true }
);

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { 
      type: Number, 
      required: true, 
      min: [1, 'Giá phải lớn hơn 0'],
      validate: {
        validator: Number.isInteger,
        message: 'Giá phải là số nguyên'
      }
    },
    discount: { 
      type: Number, 
      default: 0,
      min: [0, 'Giảm giá không được nhỏ hơn 0%'],
      max: [100, 'Giảm giá không được quá 100%'],
      validate: {
        validator: Number.isInteger,
        message: 'Phần trăm giảm giá phải là số nguyên'
      }
    },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand" },
    imageUrl: { type: String },
    countInStock: { 
      type: Number, 
      required: true, 
      default: 0,
      min: [0, 'Số lượng tồn kho không được nhỏ hơn 0'],
      validate: {
        validator: Number.isInteger,
        message: 'Số lượng tồn kho phải là số nguyên'
      }
    },
    soldCount: { type: Number, default: 0 },
    slug: { type: String, unique: true, index: true },
    reviews: [ReviewSchema],
    rating: { type: Number, required: true, default: 0 },
    numReviews: { type: Number, required: true, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);
