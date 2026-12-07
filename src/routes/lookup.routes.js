import { Router } from "express";

const router = Router();

// Get available regions
router.get("/regions", (req, res) => {
  res.status(200).json({
    success: true,
    data: ["Lagos", "Abuja", "Kano", "Rivers", "Ogun", "Kaduna", "Oyo", "Enugu",
        "Borno", "Delta", "Edo", "Ekiti", "Imo", "Ondo", "Osun", "Plateau", "Sokoto",
        "Aba", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Cross River",
    ],
  });
});

// Get accepted produce types
router.get("/produce-types", (req, res) => {
  res.status(200).json({
    success: true,
    data: [
      "Tomatoes", "Onions", "Pepper", "Fish", "Yam", "Oranges", "Meat", "Pineapples", "Cabbage", "Carrots",
      "Potatoes", "Cucumber", "Lettuce", "Mangoes", "Bananas", "Plantains", "Cocoa", "Rice", "Beans",
      "Maize", "Cassava", "Groundnuts", "Palm Oil", "Coconut", "Leafy greens"
    ],
  });
});

// Get available measurement units
router.get("/units", (req, res) => {
  res.status(200).json({
    success: true,
    data: [ 
        {name: "Kilogram", symbol: "kg"},
        {name: "Gram", symbol: "g"},
        {name: "Liter", symbol: "l"},
        {name: "Metric Ton", symbol: "tonne"},
        {name: "Crate", symbol: "crate"},
        {name: "Basket", symbol: "basket"},
        {name: "Box", symbol: "box"},
        {name: "Bag", symbol: "bag"},
        {name: "Bundle", symbol: "bundle"},
        {name: "Piece", symbol: "piece"},
    ],
  });
});

// Get available user roles
router.get("/roles", (req, res) => {
  res.status(200).json({
    success: true,
    data: ["farmer", "trader", "operator", "attendant"],
  });
});

export default router;