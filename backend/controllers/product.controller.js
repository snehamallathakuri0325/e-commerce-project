import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { Category } from "../models/category.model.js";

// CREATE PRODUCT (ADMIN ONLY)
export const createProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body || {};

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.image;

    if (!name || !price) {
      return res.status(400).json({
        message: "Name and price are required",
      });
    }

    const product = await Product.create({
      name,
      price,
      description,
      category,
      stock,
      image,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: "Product created",
      product,
    });

  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({
      message: error.message,
    });
  }
};


/////////////////////////////////////////////////////
// GET ALL PRODUCTS WITH PAGINATION (PUBLIC)

export const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const sortField = req.query.sortBy || "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
    const sort = { [sortField]: sortOrder };

    let filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.minPrice) {
      filter.price = { ...filter.price, $gte: parseFloat(req.query.minPrice) };
    }

    if (req.query.maxPrice) {
      filter.price = { ...filter.price, $lte: parseFloat(req.query.maxPrice) };
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter)
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
        hasNextPage: page < Math.ceil(totalProducts / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching products",
      error: error.message
    });
  }
};


// UPDATE PRODUCT (ADMIN ONLY)

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// DELETE PRODUCT (ADMIN ONLY)

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();

    res.status(200).json({ message: "Product deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// GET SINGLE PRODUCT BY ID (PUBLIC)

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching product",
      error: error.message
    });
  }
};


// GET NEW ARRIVALS

export const getNewArrivals = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const skip = (page - 1) * limit;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [products, totalProducts] = await Promise.all([
      Product.find({
        createdAt: { $gte: thirtyDaysAgo }
      })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments({
        createdAt: { $gte: thirtyDaysAgo }
      })
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
        hasNextPage: page < Math.ceil(totalProducts / limit),
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error("Get new arrivals error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching new arrivals",
      error: error.message
    });
  }
};


// GET PRODUCTS BY CATEGORY

export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      Product.find({ category })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments({ category })
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
        category
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching products by category",
      error: error.message
    });
  }
};


// GET ALL CATEGORIES

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ name: 1 })
      .lean();

    const productCounts = await Product.aggregate([
      {
        $match: {
          category: { $exists: true, $ne: null, $ne: "" }
        }
      },
      {
        $group: {
          _id: "$category",
          productCount: { $sum: 1 },
          image: { $first: "$image" }
        }
      }
    ]);

    const countMap = new Map(
      productCounts.map(item => [item._id, item])
    );

    const result = categories.map(cat => {
      const productData = countMap.get(cat.name);

      return {
        name: cat.name,
        productCount: productData?.productCount || 0,
        image: productData?.image || ""
      };
    });

    res.json(result);

  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      message: "Error fetching categories",
      error: error.message
    });
  }
};


// ADD NEW CATEGORY (ADMIN ONLY)

export const addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required"
      });
    }

    const trimmedName = name.trim();

    const exists = await Category.findOne({
      name: {
        $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i"
      }
    });

    if (exists) {
      return res.status(409).json({
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: trimmedName
    });

    res.status(201).json({
      message: "Category added successfully",
      category: {
        name: category.name,
        productCount: 0
      }
    });

  } catch (error) {
    console.error("Add category error:", error);
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE CATEGORY (ADMIN ONLY)

export const deleteCategory = async (req, res) => {
  try {
    const decodedName = decodeURIComponent(req.params.name);

    const category = await Category.findOneAndDelete({
      name: decodedName
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    const result = await Product.updateMany(
      { category: decodedName },
      { $set: { category: "Uncategorized" } }
    );

    res.json({
      message: `Category "${decodedName}" deleted`,
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({
      message: error.message
    });
  }
};


// DASHBOARD STATS (ADMIN ONLY)

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalUsers,
      totalCategories,
      outOfStock,
      lowStock,
      totalValueResult,
      recentProducts,
      recentUsers
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Category.countDocuments(),
      Product.countDocuments({ stock: 0 }),
      Product.countDocuments({ stock: { $gt: 0, $lte: 5 } }),

      Product.aggregate([
        {
          $group: {
            _id: null,
            totalValue: {
              $sum: { $multiply: ["$price", "$stock"] }
            }
          }
        }
      ]),

      Product.find()
        .select("name image price stock category createdAt")
        .sort({ createdAt: -1 })
        .limit(2)
        .lean(),

      User.find()
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .limit(2)
        .lean()
    ]);

    res.json({
      success: true,
      totalProducts,
      totalUsers,
      totalCategories,
      outOfStock,
      lowStock,
      totalValue: totalValueResult[0]?.totalValue || 0,
      recentProducts,
      recentUsers
    });

  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
      error: error.message
    });
  }
};
