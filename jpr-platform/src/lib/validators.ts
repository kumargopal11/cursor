import { z } from "zod";

export const PitchTypeEnum = z.enum([
	"PRESS_RELEASE",
	"EXCLUSIVE",
	"INTERVIEW_REQUEST",
	"AUTHORED_ARTICLE_REQUEST",
]);

export const CreatePitchSchema = z.object({
	type: PitchTypeEnum,
	title: z.string().min(3),
	summary: z.string().min(10),
	embargoUntil: z.string().datetime().optional().nullable(),
	contentUrl: z.string().url().optional().nullable(),
	attachmentUrls: z.array(z.string().url()).optional().default([]),
	recipientEmails: z.array(z.string().email()).optional().default([]),
});

export const SendMessageSchema = z.object({
	content: z.string().min(1).max(4000),
	audioUrl: z.string().url().optional().nullable(),
});