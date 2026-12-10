import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { getAdminSession } from "@/lib/auth";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 Mo
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 Mo

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
    }

    const imageExt = IMAGE_TYPES[file.type];
    const videoExt = VIDEO_TYPES[file.type];
    const ext = imageExt || videoExt;

    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Format non supporté (images JPG/PNG/WebP ou vidéos MP4/WebM/MOV uniquement).",
        },
        { status: 400 }
      );
    }

    const maxSize = videoExt ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          error: videoExt
            ? "Vidéo trop volumineuse (max 50 Mo)."
            : "Image trop volumineuse (max 10 Mo).",
        },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`products/${filename}`, file, {
        access: "public",
      });
      return NextResponse.json(
        { url: blob.url, mediaType: videoExt ? "video" : "image" },
        { status: 201 }
      );
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Stockage Vercel Blob non configuré. Ajoutez un store Blob dans Vercel (Storage → Blob) ou collez un lien média.",
        },
        { status: 500 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json(
      { url: `/uploads/${filename}`, mediaType: videoExt ? "video" : "image" },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/admin/upload] Erreur:", err);
    return NextResponse.json(
      { error: "Erreur lors du téléversement." },
      { status: 500 }
    );
  }
}
