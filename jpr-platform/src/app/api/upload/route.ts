import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

export const runtime = "nodejs";

export async function POST(req: Request) {
	const form = await req.formData();
	const file = form.get("file") as File | null;
	if (!file) return NextResponse.json({ ok: false, error: "No file" }, { status: 400 });
	const arrayBuffer = await file.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);
	const uploadsDir = join(process.cwd(), "public", "uploads");
	await mkdir(uploadsDir, { recursive: true });
	const ext = file.name.includes(".") ? file.name.split(".").pop() : undefined;
	const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext ? "." + ext : ""}`;
	const target = join(uploadsDir, filename);
	await writeFile(target, buffer);
	return NextResponse.json({ ok: true, url: `/uploads/${filename}` });
}