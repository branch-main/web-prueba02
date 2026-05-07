import { Router } from "express";
import {
  createOwner,
  deleteOwner,
  listOwners,
  showCreateOwner,
  showEditOwner,
  updateOwner
} from "../controllers/ownerController.js";
import { uploadImage } from "../middleware/upload.js";

export const ownerRoutes = Router();

ownerRoutes.get("/", listOwners);
ownerRoutes.get("/new", showCreateOwner);
ownerRoutes.post("/", uploadImage.single("image"), createOwner);
ownerRoutes.get("/:id/edit", showEditOwner);
ownerRoutes.put("/:id", uploadImage.single("image"), updateOwner);
ownerRoutes.delete("/:id", deleteOwner);
