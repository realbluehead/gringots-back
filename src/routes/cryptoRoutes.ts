import { Router } from "express";
import { getAssetsByAddress } from "../controllers/cryptoController";

const router = Router();

// ========== CRYPTO ASSETS ==========
router.get("/get", getAssetsByAddress);

export default router;
