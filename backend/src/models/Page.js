import mongoose from "mongoose";

// We have to define the schema shell first to allow for recursion
const BlockSchema = new mongoose.Schema();

BlockSchema.add({
  id: { type: String, required: true },
  type: { type: String, required: true },
  props: { type: mongoose.Schema.Types.Mixed, default: {} },
  columns: {
    type: [[BlockSchema]], 
    default: undefined 
  }
});

const PageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    // The top-level blocks for the page
    blocks: { type: [BlockSchema], default: [] },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.models.Page || mongoose.model("Page", PageSchema);
