import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "session_token";

export async function getCurrentUser() {
	const cookieStore = await cookies();
	const token = cookieStore.get(SESSION_COOKIE)?.value;
	if (!token) return null;
	const session = await prisma.session.findUnique({
		where: { token },
		include: { user: true },
	});
	if (!session) return null;
	if (session.expiresAt < new Date()) return null;
	return session.user;
}

export async function createSession(userId: string) {
	const token = crypto.randomUUID() + ":" + Buffer.from(crypto.getRandomValues(new Uint8Array(12))).toString("base64url");
	const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30); // 30d
	const session = await prisma.session.create({ data: { userId, token, expiresAt } });
	return session;
}