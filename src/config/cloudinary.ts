import { randomUUID } from "crypto";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import { fail } from "../utils/fail.ts";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const proofStorage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, _file) => ({
    public_id: `aksimudah/proofs/${randomUUID()}`,
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ quality: "auto", fetch_format: "auto" }],
  }),
});

export const uploadProofImage = multer({
  storage: proofStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
    cb(fail.badRequest("Format file harus jpg, jpeg, png, atau webp"));
  },
});

export { cloudinary };
