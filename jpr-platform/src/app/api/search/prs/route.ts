import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const brand = searchParams.get("brand");
	const sector = searchParams.get("sector");
	const spokesperson = searchParams.get("spokesperson");
	const onlyVerified = searchParams.get("verified") === "true";

	const profiles = await prisma.pRProfile.findMany({
		where: {
			...(sector ? { sector } : {}),
			...(spokesperson ? { spokespersonAvailable: spokesperson === "true" } : {}),
			...(onlyVerified ? { verified: true } : {}),
			...(brand ? { brands: { some: { brand: { contains: brand, mode: "insensitive" } } } } : {}),
		},
		include: { user: true, brands: true },
		orderBy: { user: { createdAt: "desc" } },
	});
	return NextResponse.json({ ok: true, data: profiles });
}