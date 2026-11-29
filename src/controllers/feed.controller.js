import { Product } from "../models/product.model.js";

const getFeed = async (req, res) => {
  try {
    console.log("Fetching feed...");
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { getFeed };
