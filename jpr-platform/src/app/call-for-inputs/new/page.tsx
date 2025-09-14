"use client";

import { useState } from "react";

export default function NewCFIPage() {
	const [title, setTitle] = useState("");
	const [details, setDetails] = useState("");
	const [deadline, setDeadline] = useState("");
	const [recipients, setRecipients] = useState("");
	const [ok, setOk] = useState(false);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function submit() {
		setLoading(true);
		setError("");
		setOk(false);
		const emails = recipients.split(/[,\s]+/).filter(Boolean);
		const res = await fetch("/api/call-for-inputs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, details, deadline: deadline || undefined, recipientEmails: emails }) });
		const d = await res.json();
		if (!res.ok) setError(d.error || "Failed to post");
		else setOk(true);
		setLoading(false);
	}

	return (
		<main className="max-w-2xl mx-auto p-8 space-y-6">
			<h1 className="text-2xl font-semibold">Call for Inputs</h1>
			<div>
				<label className="block text-sm font-medium">Title</label>
				<input className="w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
			</div>
			<div>
				<label className="block text-sm font-medium">Details</label>
				<textarea className="w-full border rounded px-3 py-2" rows={6} value={details} onChange={(e) => setDetails(e.target.value)} />
			</div>
			<div className="grid grid-cols-2 gap-4">
				<div>
					<label className="block text-sm font-medium">Deadline</label>
					<input type="datetime-local" className="w-full border rounded px-3 py-2" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
				</div>
			</div>
			<div>
				<label className="block text-sm font-medium">PR Recipient Emails</label>
				<input className="w-full border rounded px-3 py-2" value={recipients} onChange={(e) => setRecipients(e.target.value)} />
			</div>
			<button onClick={submit} disabled={loading} className="bg-black text-white px-4 py-2 rounded">{loading ? "Posting..." : "Post"}</button>
			{ok && <p className="text-green-700">Posted.</p>}
			{error && <p className="text-red-600">{error}</p>}
		</main>
	);
}