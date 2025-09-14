"use client";

import { useEffect, useState } from "react";

export default function InboxPage() {
	const [threads, setThreads] = useState<any[]>([]);
	const [active, setActive] = useState<string | null>(null);
	const [messages, setMessages] = useState<any[]>([]);
	const [text, setText] = useState("");

	useEffect(() => {
		fetch("/api/threads").then(async (r) => {
			const d = await r.json();
			if (d.ok) setThreads(d.data);
		});
	}, []);

	useEffect(() => {
		if (!active) return;
		fetch(`/api/threads/${active}/messages`).then(async (r) => {
			const d = await r.json();
			if (d.ok) setMessages(d.data);
		});
	}, [active]);

	async function send() {
		if (!active || !text.trim()) return;
		const res = await fetch(`/api/threads/${active}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: text }) });
		const d = await res.json();
		if (d.ok) {
			setMessages((m) => [...m, d.message]);
			setText("");
		}
	}

	return (
		<main className="grid grid-cols-[320px_1fr] h-[calc(100vh-57px)]">
			<aside className="border-r overflow-y-auto">
				{threads.map((t) => (
					<button key={t.id} onClick={() => setActive(t.id)} className={`w-full text-left p-3 border-b ${active === t.id ? "bg-gray-100" : ""}`}>
						<div className="text-sm font-medium truncate">{t.pitch?.title || "Conversation"}</div>
						<div className="text-xs text-gray-600 truncate">{t.lastMessage?.content || "No messages yet"}</div>
					</button>
				))}
			</aside>
			<section className="flex flex-col">
				<div className="flex-1 overflow-y-auto p-4 space-y-3">
					{messages.map((m) => (
						<div key={m.id} className="text-sm">
							<div className="text-gray-800">{m.content}</div>
							<div className="text-xs text-gray-500">{new Date(m.createdAt).toLocaleString()}</div>
						</div>
					))}
				</div>
				<div className="border-t p-3 flex gap-2">
					<input className="flex-1 border rounded px-3 py-2" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" />
					<button onClick={send} className="bg-black text-white px-4 py-2 rounded">Send</button>
				</div>
			</section>
		</main>
	);
}