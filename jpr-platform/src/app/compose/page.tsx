"use client";

import { useState } from "react";
import { PitchTypeEnum } from "@/lib/validators";

export default function ComposePage() {
	const [type, setType] = useState<(typeof PitchTypeEnum)._type>("PRESS_RELEASE");
	const [title, setTitle] = useState("");
	const [summary, setSummary] = useState("");
	const [embargoUntil, setEmbargoUntil] = useState("");
	const [contentUrl, setContentUrl] = useState("");
	const [recipients, setRecipients] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [ok, setOk] = useState(false);

	async function submit() {
		setLoading(true);
		setError("");
		setOk(false);
		const recipientEmails = recipients.split(/[,\s]+/).filter(Boolean);
		const res = await fetch("/api/pitches", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ type, title, summary, embargoUntil: embargoUntil || undefined, contentUrl: contentUrl || undefined, recipientEmails }),
		});
		const data = await res.json();
		if (!res.ok) setError(data.error || "Failed to create pitch");
		else setOk(true);
		setLoading(false);
	}

	return (
		<main className="max-w-2xl mx-auto p-8 space-y-6">
			<h1 className="text-2xl font-semibold">Compose Pitch</h1>
			<div>
				<label className="block text-sm font-medium">Type</label>
				<select className="w-full border rounded px-3 py-2" value={type} onChange={(e) => setType(e.target.value as any)}>
					{PitchTypeEnum.options.map((t) => (
						<option key={t} value={t}>{t}</option>
					))}
				</select>
			</div>
			<div>
				<label className="block text-sm font-medium">Title</label>
				<input className="w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
			</div>
			<div>
				<label className="block text-sm font-medium">Summary</label>
				<textarea className="w-full border rounded px-3 py-2" rows={6} value={summary} onChange={(e) => setSummary(e.target.value)} />
			</div>
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="block text-sm font-medium">Embargo Until</label>
					<input type="datetime-local" className="w-full border rounded px-3 py-2" value={embargoUntil} onChange={(e) => setEmbargoUntil(e.target.value)} />
				</div>
				<div>
					<label className="block text-sm font-medium">Content URL</label>
					<input className="w-full border rounded px-3 py-2" value={contentUrl} onChange={(e) => setContentUrl(e.target.value)} />
				</div>
			</div>
			<div>
				<label className="block text-sm font-medium">Recipient Emails (comma or space separated)</label>
				<input className="w-full border rounded px-3 py-2" value={recipients} onChange={(e) => setRecipients(e.target.value)} />
			</div>
			<button onClick={submit} disabled={loading} className="bg-black text-white px-4 py-2 rounded">{loading ? "Sending..." : "Send"}</button>
			{ok && <p className="text-green-700">Pitch sent.</p>}
			{error && <p className="text-red-600">{error}</p>}
		</main>
	);
}