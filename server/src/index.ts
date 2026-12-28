
import express from "express";
import cors from "cors";
import documentRoutes from "./routes/documentRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import "dotenv/config";

const app = express();

const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Document Intelligence API is running",
  });
});

app.use("/api/documents", documentRoutes);
app.use("/api/analysis", analysisRoutes);
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
