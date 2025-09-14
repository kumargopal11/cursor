import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, SESSION_COOKIE } from "@/lib/auth";
import { z } from "zod";

const Body = z.object({
	email: z.string().email().transform((e) => e.toLowerCase()),
	role: z.enum(["JOURNALIST", "PR"]),
	code: z.string().min(6).max(6),
});

export async function POST(req: Request) {
	const json = await req.json().catch(() => ({}));
	const parsed = Body.safeParse(json);
	if (!parsed.success) {
		return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
	}
	const { email, role, code } = parsed.data;
	const challenge = await prisma.otpChallenge.findFirst({
		where: { email, role, code, consumedAt: null, expiresAt: { gt: new Date() } },
	});
	if (!challenge) {
		return NextResponse.json({ ok: false, error: "Invalid or expired code" }, { status: 400 });
	}
	let user = await prisma.user.findUnique({ where: { email } });
	if (!user) {
		user = await prisma.user.create({ data: { email, role } });
	} else if (user.role !== role) {
		user = await prisma.user.update({ where: { id: user.id }, data: { role } });
	}
	await prisma.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: new Date() } });
	const session = await createSession(user.id);
	const res = NextResponse.json({ ok: true });
	res.cookies.set(SESSION_COOKIE, session.token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		path: "/",
		sameSite: "lax",
		expires: session.expiresAt,
	});
	return res;
}