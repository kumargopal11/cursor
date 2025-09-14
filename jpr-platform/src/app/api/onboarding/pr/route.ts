import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "PR") return NextResponse.json({ ok: false, error: "Not a PR user" }, { status: 403 });
	const { agency, brands = [] } = await req.json();
	const existing = await prisma.prProfile.findUnique({ where: { userId: user.id } }).catch(() => null as any);
	let profile;
	if (existing) {
		profile = await prisma.prProfile.update({ where: { userId: user.id }, data: { agency } });
	} else {
		profile = await prisma.prProfile.create({ data: { userId: user.id, agency } });
	}
	await prisma.pRBrand.deleteMany({ where: { profileId: profile.id } }).catch(() => {});
	if (Array.isArray(brands) && brands.length) {
		await prisma.pRBrand.createMany({ data: brands.map((b: string) => ({ profileId: profile.id, brand: String(b) })) }).catch(() => {});
	}
	return NextResponse.json({ ok: true });
}