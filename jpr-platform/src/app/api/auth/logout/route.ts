import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
	const cookieStore = await cookies();
	const token = cookieStore.get(SESSION_COOKIE)?.value;
	if (token) {
		await prisma.session.delete({ where: { token } }).catch(() => {});
	}
	const res = NextResponse.json({ ok: true });
	res.cookies.set(SESSION_COOKIE, "", { path: "/", expires: new Date(0) });
	return res;
}