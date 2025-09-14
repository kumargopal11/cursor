import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: { id: string } };

export async function POST(_req: Request, { params }: Params) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "JOURNALIST") return NextResponse.json({ ok: false, error: "Only journalists can star" }, { status: 403 });
	const pitchId = params.id;
	const recipient = await prisma.pitchRecipient.findUnique({ where: { pitchId_recipientId: { pitchId, recipientId: user.id } } });
	if (!recipient) return NextResponse.json({ ok: false, error: "Not a recipient" }, { status: 404 });
	const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
	const count = await prisma.pitchRecipient.count({ where: { recipientId: user.id, starredAt: { gt: weekAgo } } });
	if (count >= 1) return NextResponse.json({ ok: false, error: "Star limit reached for this week" }, { status: 429 });
	await prisma.pitchRecipient.update({ where: { id: recipient.id }, data: { starredAt: new Date() } });
	return NextResponse.json({ ok: true });
}