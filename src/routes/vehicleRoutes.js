import { Router } from "express";
import {
  createVehicle,
  deleteVehicle,
  listVehicles,
  showCreateVehicle,
  showEditVehicle,
  updateVehicle
} from "../controllers/vehicleController.js";
import { uploadVehicleImage } from "../middleware/upload.js";

export const vehicleRoutes = Router();

vehicleRoutes.get("/", listVehicles);
vehicleRoutes.get("/new", showCreateVehicle);
vehicleRoutes.post("/", uploadVehicleImage.single("image"), createVehicle);
vehicleRoutes.get("/:id/edit", showEditVehicle);
vehicleRoutes.put("/:id", uploadVehicleImage.single("image"), updateVehicle);
vehicleRoutes.delete("/:id", deleteVehicle);
