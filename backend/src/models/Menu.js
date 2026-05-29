import mongoose from "mongoose";

const MenuSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    order: { type: Number, default: 0 },
    isDropdown: { type: Boolean, default: false },
    dropdownType: { type: String, enum: ["categories", "brands", "custom", "none"], default: "none" },
    customItems: [
      {
        title: { type: String },
        url: { type: String }
      }
    ],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.models.Menu || mongoose.model("Menu", MenuSchema);
