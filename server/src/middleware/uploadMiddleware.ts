
import multer from "multer";

const allowedTypes = [
  "application/pdf",
  "text/plain",
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.includes(file.mimetype)) {
      callback(new Error("Only PDF and TXT files are supported"));
      return;
    }

    callback(null, true);
  },
});

export default upload;
