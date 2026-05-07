import { pool } from "../config/database.js";
import {
  deleteOwnerImage,
  getOwnerImageUrl,
  uploadOwnerImage
} from "../services/r2Storage.js";
import { getPagination } from "../utils/pagination.js";

export async function listOwners(request, response, next) {
  try {
    const { rows: totals } = await pool.query("SELECT COUNT(*)::int AS total FROM owners");
    const pagination = getPagination(request.query.page, totals[0].total);
    const { rows: owners } = await pool.query(`
      SELECT owners.id_owner, owners.name, owners.image, COUNT(vehicles.id_vehicle) AS vehicle_count
      FROM owners
      LEFT JOIN vehicles ON vehicles.id_owner = owners.id_owner
      GROUP BY owners.id_owner, owners.name, owners.image
      ORDER BY owners.id_owner DESC
      LIMIT $1 OFFSET $2
    `, [pagination.pageSize, pagination.offset]);

    response.render("owners/index", {
      owners,
      error: request.query.error || null,
      pagination,
      getOwnerImageUrl
    });
  } catch (error) {
    next(error);
  }
}

export function showCreateOwner(request, response) {
  response.render("owners/form", {
    owner: null,
    action: "/propietarios",
    title: "Nuevo propietario",
    formError: null
  });
}

export async function createOwner(request, response, next) {
  let uploadedImage = null;

  try {
    const name = request.body.name?.trim();

    if (!name) {
      response.status(422).render("owners/form", {
        owner: { name: request.body.name || "" },
        action: "/propietarios",
        title: "Nuevo propietario",
        formError: "El nombre es obligatorio."
      });
      return;
    }

    uploadedImage = await uploadOwnerImage(request.file);

    await pool.query("INSERT INTO owners (name, image) VALUES ($1, $2)", [name, uploadedImage]);
    response.redirect("/propietarios");
  } catch (error) {
    await deleteOwnerImage(uploadedImage);
    next(error);
  }
}

export async function showEditOwner(request, response, next) {
  try {
    const { rows: owners } = await pool.query("SELECT * FROM owners WHERE id_owner = $1", [
      request.params.id
    ]);

    if (!owners.length) {
      response.status(404).render("errors/not-found", { message: "Propietario no encontrado." });
      return;
    }

    response.render("owners/form", {
      owner: owners[0],
      action: `/propietarios/${owners[0].id_owner}?_method=PUT`,
      title: "Editar propietario",
      formError: null,
      getOwnerImageUrl
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOwner(request, response, next) {
  let uploadedImage = null;

  try {
    const name = request.body.name?.trim();
    const { rows: owners } = await pool.query("SELECT * FROM owners WHERE id_owner = $1", [
      request.params.id
    ]);

    if (!owners.length) {
      response.status(404).render("errors/not-found", { message: "Propietario no encontrado." });
      return;
    }

    if (!name) {
      response.status(422).render("owners/form", {
        owner: { ...owners[0], name: request.body.name || "" },
        action: `/propietarios/${request.params.id}?_method=PUT`,
        title: "Editar propietario",
        formError: "El nombre es obligatorio.",
        getOwnerImageUrl
      });
      return;
    }

    uploadedImage = await uploadOwnerImage(request.file);
    const image = uploadedImage || owners[0].image;

    await pool.query(
      "UPDATE owners SET name = $1, image = $2 WHERE id_owner = $3",
      [name, image, request.params.id]
    );

    if (uploadedImage && owners[0].image) {
      await deleteOwnerImage(owners[0].image);
    }

    response.redirect("/propietarios");
  } catch (error) {
    await deleteOwnerImage(uploadedImage);
    next(error);
  }
}

export async function deleteOwner(request, response, next) {
  try {
    const { rows: vehicles } = await pool.query(
      "SELECT COUNT(*)::int AS total FROM vehicles WHERE id_owner = $1",
      [request.params.id]
    );

    if (vehicles[0].total > 0) {
      response.redirect("/propietarios?error=No se puede eliminar un propietario con vehículos asociados.");
      return;
    }

    const { rows: owners } = await pool.query("SELECT image FROM owners WHERE id_owner = $1", [
      request.params.id
    ]);

    if (!owners.length) {
      response.status(404).render("errors/not-found", { message: "Propietario no encontrado." });
      return;
    }

    await pool.query("DELETE FROM owners WHERE id_owner = $1", [request.params.id]);
    await deleteOwnerImage(owners[0].image);
    response.redirect("/propietarios");
  } catch (error) {
    next(error);
  }
}
