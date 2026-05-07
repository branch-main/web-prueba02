import multer from "multer";

function imageFilter(request, file, callback) {
  if (!file.mimetype.startsWith("image/")) {
    callback(new Error("Only image files are allowed."));
    return;
  }

  callback(null, true);
}

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: {
    fileSize: 2 * 1024 * 1024
  }
});

export const uploadVehicleImage = uploadImage;
