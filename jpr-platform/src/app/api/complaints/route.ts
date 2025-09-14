import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const { againstEmail, category, description } = await req.json();
	const against = await prisma.user.findUnique({ where: { email: againstEmail.toLowerCase() } });
	if (!against) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
	await prisma.complaint.create({ data: { reporterId: user.id, againstId: against.id, category, description } });
	return NextResponse.json({ ok: true });
}