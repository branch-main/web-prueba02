import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import methodOverride from "method-override";
import { ownerRoutes } from "./routes/ownerRoutes.js";
import { vehicleRoutes } from "./routes/vehicleRoutes.js";
import { testConnection } from "./config/database.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

app.set("view engine", "ejs");
app.set("views", path.join(currentDirectory, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(process.cwd(), "public")));

app.get("/", (request, response) => {
  response.redirect("/vehiculos");
});

app.use("/vehiculos", vehicleRoutes);
app.use("/propietarios", ownerRoutes);

app.use((request, response) => {
  response.status(404).render("errors/not-found", { message: "Página no encontrada." });
});

app.use((error, request, response, _next) => {
  const message = error.message || "Ocurrió un error inesperado.";
  response.status(500).render("errors/server-error", { message });
});

try {
  await testConnection();
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Database connection failed:", error.message || error.code || String(error));
  process.exit(1);
}
