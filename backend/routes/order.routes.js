import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getMyOrders } from "../controllers/order.controller.js";

const router = express.Router();

router.use(protect);

router.get("/my-orders", getMyOrders);

export default router;