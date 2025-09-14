import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { autoTagBeats } from "@/lib/ai";

export async function POST(req: Request) {
	const { text } = await req.json();
	const beats = autoTagBeats(String(text || ""));
	if (!beats.length) return NextResponse.json({ ok: true, data: [] });
	const journalists = await prisma.journalistProfile.findMany({
		where: { beats: { some: { beat: { in: beats } } } },
		include: { user: true, beats: true },
		take: 20,
	});
	return NextResponse.json({ ok: true, data: journalists });
}