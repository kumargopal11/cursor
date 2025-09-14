import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { SendMessageSchema } from "@/lib/validators";

type Params = { params: { id: string } };

export async function GET(_req: Request, { params }: Params) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const member = await prisma.threadParticipant.findUnique({ where: { threadId_userId: { threadId: params.id, userId: user.id } } });
	if (!member) return NextResponse.json({ ok: false }, { status: 403 });
	const messages = await prisma.message.findMany({ where: { threadId: params.id }, orderBy: { createdAt: "asc" } });
	return NextResponse.json({ ok: true, data: messages });
}

export async function POST(req: Request, { params }: Params) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const members = await prisma.threadParticipant.findMany({ where: { threadId: params.id } });
	if (!members.some((m) => m.userId === user.id)) return NextResponse.json({ ok: false }, { status: 403 });
	// block enforcement: if any pair is blocked, prevent
	const otherUserIds = members.filter((m) => m.userId !== user.id).map((m) => m.userId);
	const blocks = await prisma.block.findMany({ where: { OR: [ { blockerId: user.id, blockedId: { in: otherUserIds } }, { blockerId: { in: otherUserIds }, blockedId: user.id } ] } });
	if (blocks.length) return NextResponse.json({ ok: false, error: "Participant is blocked" }, { status: 403 });
	const json = await req.json().catch(() => ({}));
	const parsed = SendMessageSchema.safeParse(json);
	if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
	const { content, audioUrl } = parsed.data;
	const msg = await prisma.message.create({ data: { threadId: params.id, senderId: user.id, content, audioUrl: audioUrl || null } });
	return NextResponse.json({ ok: true, message: msg });
}