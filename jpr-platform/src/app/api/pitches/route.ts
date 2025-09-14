import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CreatePitchSchema } from "@/lib/validators";
import { autoTagBeats, autoTagSectors, summarizeText } from "@/lib/ai";

function getBrandLimitForTier(tier?: string | null) {
	switch ((tier || "free").toLowerCase()) {
		case "free":
			return 1;
		case "pro":
			return 5;
		case "enterprise":
			return 1000; // effectively unlimited for MVP
		default:
			return 1;
	}
}

export async function POST(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	if (user.role !== "PR") return NextResponse.json({ ok: false, error: "Only PRs can send pitches" }, { status: 403 });

	// Enforce subscription brand limits for PR senders
	const pr = await prisma.pRProfile.findUnique({ where: { userId: user.id }, include: { brands: true } });
	if (!pr) return NextResponse.json({ ok: false, error: "Complete PR onboarding first" }, { status: 400 });
	const limit = getBrandLimitForTier(pr.tier);
	if ((pr.brands?.length || 0) > limit) {
		return NextResponse.json({ ok: false, error: `Brand limit exceeded for tier '${pr.tier}'. Please remove brands or upgrade.` }, { status: 402 });
	}

	const json = await req.json().catch(() => ({}));
	const parsed = CreatePitchSchema.safeParse(json);
	if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid input" }, { status: 400 });
	const { type, title, summary, embargoUntil, contentUrl, attachmentUrls, recipientEmails } = parsed.data;

	// Enforce exclusives: max one recipient
	if (type === "EXCLUSIVE" && recipientEmails && recipientEmails.length !== 1) {
		return NextResponse.json({ ok: false, error: "Exclusive must target exactly one journalist" }, { status: 400 });
	}

	const aiTags = Array.from(new Set([...autoTagBeats(title + " " + summary), ...autoTagSectors(title + " " + summary)]));
	const aiSummary = summarizeText(summary);

	try {
		const pitch = await prisma.$transaction(async (tx) => {
			const created = await tx.pitch.create({
				data: {
					senderId: user.id,
					type,
					title,
					summary,
					embargoUntil: embargoUntil ? new Date(embargoUntil) : null,
					contentUrl: contentUrl || null,
					aiSummary,
				},
			});
			if (attachmentUrls && attachmentUrls.length) {
				await tx.pitchAttachment.createMany({ data: attachmentUrls.map((url) => ({ pitchId: created.id, url })) });
			}
			if (aiTags.length) {
				await tx.pitchTag.createMany({ data: aiTags.map((tag) => ({ pitchId: created.id, tag })) });
			}
			// recipients and thread
			let threadId: string | null = null;
			if (recipientEmails && recipientEmails.length) {
				const recipients = await tx.user.findMany({ where: { email: { in: recipientEmails.map((e) => e.toLowerCase()) }, role: "JOURNALIST" } });
				if (recipients.length !== recipientEmails.length) {
					throw new Error("Some recipients not found or not journalists");
				}
				// block enforcement: either side blocking prevents messaging
				const recipientIds = recipients.map((r) => r.id);
				const blocks = await tx.block.findMany({
					where: {
						OR: [
							{ blockerId: user.id, blockedId: { in: recipientIds } },
							{ blockerId: { in: recipientIds }, blockedId: user.id },
						],
					},
				});
				if (blocks.length) {
					throw new Error("One or more recipients are blocked");
				}
				await tx.pitchRecipient.createMany({ data: recipients.map((r) => ({ pitchId: created.id, recipientId: r.id })) });
				const thread = await tx.thread.create({ data: { pitchId: created.id } });
				threadId = thread.id;
				await tx.threadParticipant.createMany({
					data: [
						{ threadId: thread.id, userId: user.id, role: "sender" },
						...recipients.map((r) => ({ threadId: thread.id, userId: r.id, role: "recipient" })),
					],
				});
			}
			return { ...created, threadId };
		});
		return NextResponse.json({ ok: true, pitch });
	} catch (e: any) {
		return NextResponse.json({ ok: false, error: e.message || "Failed" }, { status: 400 });
	}
}

export async function GET(req: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ ok: false }, { status: 401 });
	const { searchParams } = new URL(req.url);
	const box = searchParams.get("box") || "received"; // received|sent
	const type = searchParams.get("type");
	if (box === "sent") {
		const data = await prisma.pitch.findMany({
			where: { senderId: user.id, ...(type ? { type: type as any } : {}) },
			orderBy: { createdAt: "desc" },
		});
		return NextResponse.json({ ok: true, data });
	}
	// received: by recipient
	const recs = await prisma.pitchRecipient.findMany({
		where: { recipientId: user.id, ...(type ? { pitch: { type: type as any } } : {}) },
		include: { pitch: true },
		orderBy: { createdAt: "desc" },
	});
	return NextResponse.json({ ok: true, data: recs.map((r) => r.pitch) });
}