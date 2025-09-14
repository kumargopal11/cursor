import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const Body = z.object({
	email: z.string().email().transform((e) => e.toLowerCase()),
	role: z.enum(["JOURNALIST", "PR"]),
});

function generateCode() {
	return String(Math.floor(100000 + Math.random() * 900000));
}

export async function POST(req: Request) {
	const json = await req.json().catch(() => ({}));
	const parsed = Body.safeParse(json);
	if (!parsed.success) {
		return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
	}
	const { email, role } = parsed.data;
	const code = generateCode();
	const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
	await prisma.otpChallenge.create({
		data: { email, role, code, expiresAt },
	});
	const payload: any = { ok: true };
	if (process.env.NODE_ENV !== "production") payload.devCode = code;
	return NextResponse.json(payload);
}