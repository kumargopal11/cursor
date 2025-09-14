import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "JOURNALIST") return NextResponse.json({ ok: false, error: "Only journalists can post" }, { status: 403 });
	const { title, details, deadline, recipientEmails = [] } = await req.json();
	const prUsers = recipientEmails.length
		? await prisma.user.findMany({ where: { email: { in: recipientEmails.map((e: string) => e.toLowerCase()) }, role: "PR" } })
		: [];
	const call = await prisma.callForInput.create({ data: { journalistId: user.id, title, details, deadline: deadline ? new Date(deadline) : null } });
	if (prUsers.length) {
		await prisma.callTarget.createMany({ data: prUsers.map((u) => ({ callId: call.id, prUserId: u.id })) });
	}
	return NextResponse.json({ ok: true, call });
}