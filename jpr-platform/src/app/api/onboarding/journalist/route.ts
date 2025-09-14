import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "JOURNALIST") return NextResponse.json({ ok: false, error: "Not a journalist" }, { status: 403 });
	const { publication, beats = [], geography, works = [] } = await req.json();
	const existing = await prisma.journalistProfile.findUnique({ where: { userId: user.id } });
	const profile = existing
		? await prisma.journalistProfile.update({ where: { userId: user.id }, data: { publication, geography } })
		: await prisma.journalistProfile.create({ data: { userId: user.id, publication, geography } });
	await prisma.journalistBeat.deleteMany({ where: { profileId: profile.id } });
	await prisma.journalistWork.deleteMany({ where: { profileId: profile.id } });
	if (Array.isArray(beats) && beats.length) {
		await prisma.journalistBeat.createMany({ data: beats.map((b: string) => ({ profileId: profile.id, beat: String(b) })) });
	}
	if (Array.isArray(works) && works.length) {
		await prisma.journalistWork.createMany({ data: works.map((u: string) => ({ profileId: profile.id, url: String(u) })) });
	}
	return NextResponse.json({ ok: true });
}