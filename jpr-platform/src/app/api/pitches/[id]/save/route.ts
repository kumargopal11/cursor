import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: { id: string } };

export async function POST(_req: Request, { params }: Params) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "JOURNALIST") return NextResponse.json({ ok: false, error: "Only journalists can save" }, { status: 403 });
	const rel = await prisma.pitchRecipient.findUnique({ where: { pitchId_recipientId: { pitchId: params.id, recipientId: user.id } } });
	if (!rel) return NextResponse.json({ ok: false, error: "Not a recipient" }, { status: 404 });
	await prisma.pitchRecipient.update({ where: { id: rel.id }, data: { savedAt: new Date() } });
	return NextResponse.json({ ok: true });
}