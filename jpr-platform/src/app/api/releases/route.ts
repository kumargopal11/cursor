import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
	const data = await prisma.pitch.findMany({ where: { type: "PRESS_RELEASE" }, orderBy: { createdAt: "desc" }, take: 100 });
	return NextResponse.json({ ok: true, data });
}