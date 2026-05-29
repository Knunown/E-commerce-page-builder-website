import { Router } from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Category from "../models/Category.js";
import Brand from "../models/Brand.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import { generateUniqueSlug } from "../utils/slug.js";
import { deleteImageFromCloudinary } from "../utils/cloudinary.js";

const router = Router();

// Public routes
router.get("/facets", async (req, res) => {
  try {
    const { q, category, brand, minPrice, maxPrice } = req.query;
    
    // Function to build filter based on query params
    const buildFilter = async (excludeField) => {
      let filter = {};
      if (q) filter.name = { $regex: q, $options: "i" };
      
      if (category && excludeField !== "category") {
        const cat = await Category.findOne({ slug: category });
        if (cat) filter.category = cat._id;
      }
      
      if (brand && excludeField !== "brand") {
        const b = await Brand.findOne({ slug: brand });
        if (b) filter.brand = b._id;
      }

      // We don't filter facets by price here to allow users to see price ranges 
      // even if they've selected one, unless it's a category/brand selection.
      // But for faceted search, usually we filter by other facets.
      return filter;
    };

    // For available categories: filter by (brand + q)
    const categoryFilter = await buildFilter("category");
    const availableCategories = await Product.distinct("category", categoryFilter);
    const categories = await Category.find({ _id: { $in: availableCategories } });

    // For available brands: filter by (category + q)
    const brandFilter = await buildFilter("brand");
    const availableBrands = await Product.distinct("brand", brandFilter);
    const brands = await Brand.find({ _id: { $in: availableBrands } });

    // For available price ranges: filter by (category + brand + q)
    const facetFilter = await buildFilter("none"); // Filter by all except price
    
    // Get distinct products matching current category/brand/q to see which price ranges are valid
    const facetProducts = await Product.aggregate([
      { $match: facetFilter },
      {
        $addFields: {
          finalPrice: {
            $cond: {
              if: { $gt: ["$discount", 0] },
              then: { $round: [{ $multiply: ["$price", { $subtract: [1, { $divide: ["$discount", 100] }] }] }, 0] },
              else: "$price"
            }
          }
        }
      },
      {
        $group: {
          _id: null,
          prices: { $addToSet: "$finalPrice" }
        }
      }
    ]);

    const availablePrices = facetProducts.length > 0 ? facetProducts[0].prices : [];
    
    res.json({
      categories,
      brands,
      availablePrices
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/top-selling", async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Aggregate orders in the last 7 days to find best sellers
    const topProductsAgg = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          status: { $ne: "cancelled" }
        }
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 20 } // Get more to account for out of stock filtering
    ]);

    const productIds = topProductsAgg.map(item => item._id);

    // Fetch product details - only in stock products
    let products = await Product.find({ 
      _id: { $in: productIds },
      countInStock: { $gt: 0 } 
    })
      .populate("category")
      .populate("brand");

    // Re-sort products to match the aggregation order (by sales volume)
    let sortedProducts = productIds.map(id => 
      products.find(p => p._id.toString() === id.toString())
    ).filter(p => p).slice(0, 8);

    // Fallback: If less than 8 products sold in the last 7 days, 
    // fill the rest with overall top sellers that are in stock
    if (sortedProducts.length < 8) {
      const remainingLimit = 8 - sortedProducts.length;
      const excludeIds = sortedProducts.map(p => p._id);
      
      const overallTopSellers = await Product.find({ 
        _id: { $nin: excludeIds },
        countInStock: { $gt: 0 }
      })
        .populate("category")
        .populate("brand")
        .sort({ soldCount: -1 })
        .limit(remainingLimit);
        
      sortedProducts = [...sortedProducts, ...overallTopSellers];
    }

    res.json(sortedProducts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/newest", async (req, res) => {
  try {
    const products = await Product.find({ countInStock: { $gt: 0 } })
      .populate("category")
      .populate("brand")
      .sort({ createdAt: -1 })
      .limit(8);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { q, category, brand, status, sort, minPrice, maxPrice, page = 1, limit = 16, ids } = req.query;

    // Xử lý riêng khi có ids — dùng cho sync giỏ hàng
    if (ids) {
      const idArray = ids.split(",").filter(Boolean);
      const products = await Product.find({ _id: { $in: idArray } })
        .populate("category")
        .populate("brand");
      return res.json(products);
    }
    const skip = (Number(page) - 1) * Number(limit);
    
    let filter = {};
    if (q) {
      filter.name = { $regex: q, $options: "i" };
    }
    
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.category = cat._id;
    }
    
    if (brand) {
      const b = await Brand.findOne({ slug: brand });
      if (b) filter.brand = b._id;
    }

    if (status) {
      if (status === "sale") {
        filter.discount = { $gt: 0 };
      } else if (status === "inStock") {
        filter.countInStock = { $gt: 0 };
      } else if (status === "outOfStock") {
        filter.countInStock = { $lte: 0 };
      }
    }

    // Use aggregation to add sortOrder and finalPrice
    let pipeline = [
      { $match: filter },
      {
        $addFields: {
          finalPrice: {
            $cond: {
              if: { $gt: ["$discount", 0] },
              then: { $round: [{ $multiply: ["$price", { $subtract: [1, { $divide: ["$discount", 100] }] }] }, 0] },
              else: "$price"
            }
          },
          sortOrder: {
            $cond: { if: { $gt: ["$countInStock", 0] }, then: 1, else: 0 }
          }
        }
      }
    ];

    // Filter by finalPrice if provided
    if (minPrice || maxPrice) {
      let priceFilter = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      pipeline.push({ $match: { finalPrice: priceFilter } });
    }

    // Get total count for pagination
    const totalPipeline = [...pipeline, { $count: "total" }];
    const countResult = await Product.aggregate(totalPipeline);
    const totalProducts = countResult.length > 0 ? countResult[0].total : 0;

    // Determine secondary sort
    let secondarySort = { createdAt: -1 };
    if (sort === "priceAsc") {
      secondarySort = { finalPrice: 1 };
    } else if (sort === "priceDesc") {
      secondarySort = { finalPrice: -1 };
    } else if (sort === "soldCount") {
      secondarySort = { soldCount: -1 };
    } else if (sort === "newest") {
      secondarySort = { createdAt: -1 };
    }

    pipeline.push({ $sort: { sortOrder: -1, ...secondarySort } });
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: Number(limit) });

    // Populate after sort and pagination
    const products = await Product.aggregate(pipeline);
    
    // Convert back to mongoose models for population
    const populatedProducts = await Product.populate(products, [
      { path: "category" },
      { path: "brand" }
    ]);

    res.json({
      products: populatedProducts,
      total: totalProducts,
      page: Number(page),
      pages: Math.ceil(totalProducts / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:slug", async (req, res) => {
  const { slug } = req.params;
  
  // Try to find by slug first
  let product = await Product.findOne({ slug }).populate("category").populate("brand");
  
  // Fallback to find by ID if not found by slug (for backward compatibility)
  if (!product && slug.match(/^[0-9a-fA-F]{24}$/)) {
    product = await Product.findById(slug).populate("category").populate("brand");
  }

  if (!product) return res.status(404).json({ error: "Sản phẩm không tồn tại" });
  res.json(product);
});

// Review route
router.post("/:id/reviews", requireAuth, async (req, res) => {
  try {
    const { rating, comment, orderId } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      // Check if this specific order has already been reviewed for this product
      const alreadyReviewed = product.reviews.find(
        (r) => 
          r.user.toString() === req.user.id.toString() && 
          r.order?.toString() === orderId?.toString()
      );

      if (alreadyReviewed && orderId) {
        return res.status(400).json({ error: "Sản phẩm trong đơn hàng này đã được đánh giá" });
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user.id,
        order: orderId
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();

      if (orderId) {
        await Order.findOneAndUpdate(
          { _id: orderId, user: req.user.id },
          { $addToSet: { reviewedItems: product._id } }
        );
      }

      res.status(201).json({ message: "Đánh giá đã được thêm" });
    } else {
      res.status(404).json({ error: "Sản phẩm không tồn tại" });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Admin routes
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, price } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Tên sản phẩm không được để trống" });
    }
    
    if (price <= 0 || !Number.isInteger(Number(price))) {
      return res.status(400).json({ error: "Giá sản phẩm phải là số nguyên lớn hơn 0" });
    }

    const finalSlug = await generateUniqueSlug(Product, slug || name);
    const created = await Product.create({ ...req.body, slug: finalSlug });
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, slug, imageUrl, price } = req.body;
    
    if (name !== undefined && (!name || !name.trim())) {
      return res.status(400).json({ error: "Tên sản phẩm không được để trống" });
    }
    
    if (price !== undefined && (price <= 0 || !Number.isInteger(Number(price)))) {
      return res.status(400).json({ error: "Giá sản phẩm phải là số nguyên lớn hơn 0" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Not found" });

    // Delete old image if it's different from the new one
    if (imageUrl && product.imageUrl && imageUrl !== product.imageUrl) {
        await deleteImageFromCloudinary(product.imageUrl);
    }

    const finalSlug = await generateUniqueSlug(Product, slug || (name || product.name), req.params.id);
    const updated = await Product.findByIdAndUpdate(
      req.params.id, 
      { ...req.body, slug: finalSlug }, 
      { new: true, runValidators: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Not found" });

    // Delete image from Cloudinary
    if (product.imageUrl) {
        await deleteImageFromCloudinary(product.imageUrl);
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
