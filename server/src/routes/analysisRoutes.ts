
import { Router } from "express";

import { analyzeDocumentsController } from "../controllers/analysisController.js";

import {
  getAnalysisHistory,
  getAnalysisById,
} from "../controllers/analysisHistoryController.js";

const router = Router();

// Create a new analysis
router.post("/", analyzeDocumentsController);

// Retrieve all previous analyses
router.get("/", getAnalysisHistory);

// Retrieve a specific analysis
router.get("/:id", getAnalysisById);

export default router;
