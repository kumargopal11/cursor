import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const beat = searchParams.get("beat");
	const geography = searchParams.get("geography");
	const seniority = searchParams.get("seniority");
	const publication = searchParams.get("publication");

	const profiles = await prisma.journalistProfile.findMany({
		where: {
			...(geography ? { geography } : {}),
			...(seniority ? { seniority } : {}),
			...(publication ? { publication: { contains: publication, mode: "insensitive" } } : {}),
			...(beat ? { beats: { some: { beat: { contains: beat, mode: "insensitive" } } } } : {}),
		},
		include: { user: { select: { name: true, id: true } }, beats: true, works: true },
		orderBy: { user: { createdAt: "desc" } },
	});
	const data = profiles.map((p) => ({
		id: p.id,
		userId: p.user?.id,
		userName: p.user?.name || null,
		publication: p.publication,
		geography: p.geography,
		seniority: p.seniority,
		beats: p.beats?.map((b) => b.beat) || [],
		works: p.works?.map((w) => w.url) || [],
	}));
	return NextResponse.json({ ok: true, data });
}