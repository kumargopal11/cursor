import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const { blockedEmail, reason } = await req.json();
	const blocked = await prisma.user.findUnique({ where: { email: blockedEmail.toLowerCase() } });
	if (!blocked) return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
	if (blocked.id === user.id) return NextResponse.json({ ok: false, error: "Cannot block self" }, { status: 400 });
	await prisma.block.create({ data: { blockerId: user.id, blockedId: blocked.id, reason } });
	return NextResponse.json({ ok: true });
}