import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const participants = await prisma.threadParticipant.findMany({
		where: { userId: user.id },
		include: { thread: { include: { messages: { orderBy: { createdAt: "desc" }, take: 1 }, pitch: true } } },
		orderBy: { thread: { createdAt: "desc" } },
	});
	const data = participants.map((p) => ({
		id: p.threadId,
		pitch: p.thread.pitch,
		lastMessage: p.thread.messages[0] || null,
	}));
	return NextResponse.json({ ok: true, data });
}