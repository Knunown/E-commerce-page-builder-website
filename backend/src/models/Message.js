import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // The customer this chat belongs to
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderModel: { type: String, enum: ["User", "Admin"], required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    isAI: { type: Boolean, default: false },
    suggestedProducts: [
      {
        _id: String,
        name: String,
        price: Number,
        imageUrl: String,
        slug: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Message || mongoose.model("Message", MessageSchema);