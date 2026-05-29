import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    orderCode: { type: String, unique: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, default: 1 },
        price: { type: Number, required: true },
        originalPrice: { type: Number },
        discount: { type: Number, default: 0 }
      }
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending"
    },
    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      country: { type: String, required: true, default: "Việt Nam" }
    },
    phone: { type: String, required: true },
    note: { type: String },
    paymentMethod: { type: String, required: true, default: "COD" },
    paymentResult: {
      id: { type: String },
      status: { type: String },
      update_time: { type: String },
      email_address: { type: String }
    },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date },
    reviewedItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    cancellationStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected", "admin_cancelled"],
      default: "none"
    },
    cancellationRequested: { type: Boolean, default: false },
    cancellationReason: { type: String },
    cancellationResponse: { type: String },
    stockSubtracted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

OrderSchema.pre("save", async function (next) {
  if (!this.orderCode) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const random = Math.floor(1000 + Math.random() * 9000);
    this.orderCode = `TOY${year}${month}${day}${random}`;
  }
  next();
});

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
