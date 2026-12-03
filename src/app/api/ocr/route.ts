import { NextRequest, NextResponse } from "next/server";
import { ocrImages } from "@/lib/ocr";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const files = form.getAll("images").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "no images" }, { status: 400 });
    }
    if (files.length > 6) {
      return NextResponse.json({ error: "max 6 images" }, { status: 400 });
    }
    const images = await Promise.all(
      files.map(async (f) => {
        const buf = Buffer.from(await f.arrayBuffer());
        const sizeMb = buf.length / 1024 / 1024;
        if (sizeMb > 8) throw new Error("image too large");
        return { mimeType: f.type || "image/jpeg", data: buf.toString("base64") };
      })
    );
    const out = await ocrImages(images);
    return NextResponse.json(out);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "ocr failed" }, { status: 500 });
  }
}
