import { pool } from "../config/database.js";
import {
  deleteVehicleImage,
  getVehicleImageUrl,
  uploadVehicleImage
} from "../services/r2Storage.js";
import { getPagination } from "../utils/pagination.js";

async function getOwners() {
  const { rows: owners } = await pool.query("SELECT * FROM owners ORDER BY name ASC");
  return owners;
}

export async function listVehicles(request, response, next) {
  try {
    const { rows: totals } = await pool.query("SELECT COUNT(*)::int AS total FROM vehicles");
    const pagination = getPagination(request.query.page, totals[0].total);
    const { rows: vehicles } = await pool.query(`
      SELECT vehicles.id_vehicle, vehicles.model, vehicles.image, owners.name AS owner_name
      FROM vehicles
      INNER JOIN owners ON owners.id_owner = vehicles.id_owner
      ORDER BY vehicles.id_vehicle DESC
      LIMIT $1 OFFSET $2
    `, [pagination.pageSize, pagination.offset]);

    response.render("vehicles/index", { vehicles, getVehicleImageUrl, pagination });
  } catch (error) {
    next(error);
  }
}

export async function showCreateVehicle(request, response, next) {
  try {
    response.render("vehicles/form", {
      vehicle: null,
      owners: await getOwners(),
      action: "/vehiculos",
      title: "Nuevo vehículo",
      formError: null
    });
  } catch (error) {
    next(error);
  }
}

export async function createVehicle(request, response, next) {
  let uploadedImage = null;

  try {
    const model = request.body.model?.trim();
    const idOwner = request.body.id_owner;
    const owners = await getOwners();

    if (!model || !idOwner) {
      response.status(422).render("vehicles/form", {
        vehicle: { model: request.body.model || "", id_owner: idOwner || "" },
        owners,
        action: "/vehiculos",
        title: "Nuevo vehículo",
        formError: "El modelo y propietario son obligatorios."
      });
      return;
    }

    uploadedImage = await uploadVehicleImage(request.file);

    await pool.query(
      "INSERT INTO vehicles (model, image, id_owner) VALUES ($1, $2, $3)",
      [model, uploadedImage, idOwner]
    );

    response.redirect("/vehiculos");
  } catch (error) {
    await deleteVehicleImage(uploadedImage);
    next(error);
  }
}

export async function showEditVehicle(request, response, next) {
  try {
    const { rows: vehicles } = await pool.query("SELECT * FROM vehicles WHERE id_vehicle = $1", [
      request.params.id
    ]);

    if (!vehicles.length) {
      response.status(404).render("errors/not-found", { message: "Vehículo no encontrado." });
      return;
    }

    response.render("vehicles/form", {
      vehicle: vehicles[0],
      owners: await getOwners(),
      action: `/vehiculos/${vehicles[0].id_vehicle}?_method=PUT`,
      title: "Editar vehículo",
      formError: null,
      getVehicleImageUrl
    });
  } catch (error) {
    next(error);
  }
}

export async function updateVehicle(request, response, next) {
  let uploadedImage = null;

  try {
    const model = request.body.model?.trim();
    const idOwner = request.body.id_owner;
    const { rows: vehicles } = await pool.query("SELECT * FROM vehicles WHERE id_vehicle = $1", [
      request.params.id
    ]);

    if (!vehicles.length) {
      response.status(404).render("errors/not-found", { message: "Vehículo no encontrado." });
      return;
    }

    if (!model || !idOwner) {
      response.status(422).render("vehicles/form", {
        vehicle: { ...vehicles[0], model: request.body.model || "", id_owner: idOwner || "" },
        owners: await getOwners(),
        action: `/vehiculos/${request.params.id}?_method=PUT`,
        title: "Editar vehículo",
        formError: "El modelo y propietario son obligatorios.",
        getVehicleImageUrl
      });
      return;
    }

    uploadedImage = await uploadVehicleImage(request.file);
    const image = uploadedImage || vehicles[0].image;

    await pool.query(
      "UPDATE vehicles SET model = $1, image = $2, id_owner = $3 WHERE id_vehicle = $4",
      [model, image, idOwner, request.params.id]
    );

    if (uploadedImage && vehicles[0].image) {
      await deleteVehicleImage(vehicles[0].image);
    }

    response.redirect("/vehiculos");
  } catch (error) {
    await deleteVehicleImage(uploadedImage);
    next(error);
  }
}

export async function deleteVehicle(request, response, next) {
  try {
    const { rows: vehicles } = await pool.query("SELECT image FROM vehicles WHERE id_vehicle = $1", [
      request.params.id
    ]);

    if (!vehicles.length) {
      response.status(404).render("errors/not-found", { message: "Vehículo no encontrado." });
      return;
    }

    await pool.query("DELETE FROM vehicles WHERE id_vehicle = $1", [request.params.id]);
    await deleteVehicleImage(vehicles[0].image);
    response.redirect("/vehiculos");
  } catch (error) {
    next(error);
  }
}
