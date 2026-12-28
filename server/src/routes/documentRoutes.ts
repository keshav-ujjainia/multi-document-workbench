
import { Router } from "express";
import upload from "../middleware/uploadMiddleware.js";
import { uploadDocuments } from "../controllers/documentController.js";

const router = Router();

router.post(
  "/upload",
  upload.array("documents", 5),
  uploadDocuments
);

export default router;
