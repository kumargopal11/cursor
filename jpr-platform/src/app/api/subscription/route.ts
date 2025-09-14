import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function getBrandLimitForTier(tier?: string | null) {
	switch ((tier || "free").toLowerCase()) {
		case "free":
			return 1;
		case "pro":
			return 5;
		case "enterprise":
			return 1000;
		default:
			return 1;
	}
}

export async function GET() {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "PR") return NextResponse.json({ ok: false, error: "Not a PR user" }, { status: 403 });
	const pr = await prisma.pRProfile.findUnique({ where: { userId: user.id }, include: { brands: true } });
	if (!pr) return NextResponse.json({ ok: false, error: "No profile" }, { status: 404 });
	const limit = getBrandLimitForTier(pr.tier);
	return NextResponse.json({ ok: true, tier: pr.tier, brandCount: pr.brands.length, brandLimit: limit });
}