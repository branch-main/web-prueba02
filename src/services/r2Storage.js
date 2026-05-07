import fs from "fs/promises";
import path from "path";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function getRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getR2Config() {
  return {
    bucket: getRequiredEnv("R2_BUCKET"),
    endpoint: getRequiredEnv("R2_ENDPOINT"),
    publicUrl: getRequiredEnv("R2_PUBLIC_URL").replace(/\/$/, ""),
    accessKeyId: getRequiredEnv("R2_ACCESS_KEY_ID"),
    secretAccessKey: getRequiredEnv("R2_SECRET_ACCESS_KEY")
  };
}

function createR2Client() {
  const config = getR2Config();

  return new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey
    }
  });
}

function createObjectKey(folder, file) {
  const extension = path.extname(file.originalname).toLowerCase();
  const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
  return `${folder}/${uniqueName}`;
}

function isR2Key(key) {
  return key.includes("/");
}

async function deleteLocalUpload(filename) {
  const imagePath = path.join(process.cwd(), "public", "uploads", filename);

  await fs.unlink(imagePath).catch((error) => {
    if (error.code !== "ENOENT") {
      throw error;
    }
  });
}

async function uploadImage(folder, file) {
  if (!file) {
    return null;
  }

  const config = getR2Config();
  const client = createR2Client();
  const key = createObjectKey(folder, file);

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype
    })
  );

  return key;
}

export async function deleteImage(key) {
  if (!key) {
    return;
  }

  if (!isR2Key(key)) {
    await deleteLocalUpload(key);
    return;
  }

  const config = getR2Config();
  const client = createR2Client();

  await client.send(
    new DeleteObjectCommand({
      Bucket: config.bucket,
      Key: key
    })
  );
}

export function getImageUrl(key) {
  if (!key) {
    return null;
  }

  if (!isR2Key(key)) {
    return `/uploads/${key}`;
  }

  const config = getR2Config();
  return `${config.publicUrl}/${key}`;
}

export async function uploadVehicleImage(file) {
  return uploadImage("vehicles", file);
}

export async function uploadOwnerImage(file) {
  return uploadImage("owners", file);
}

export const deleteVehicleImage = deleteImage;
export const deleteOwnerImage = deleteImage;
export const getVehicleImageUrl = getImageUrl;
export const getOwnerImageUrl = getImageUrl;
