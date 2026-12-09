import { Router } from 'express';
import {
    getOperatorProfile,
    updateOperatorProfile,
    getOperatorDashboard,
} from "../controllers/operators.controller.js";

const router = Router()

router.get("/profile", getOperatorProfile);

router.patch("/profile", updateOperatorProfile);

router.get("/dashboard", getOperatorDashboard);

export default router;