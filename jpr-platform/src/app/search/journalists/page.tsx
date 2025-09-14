"use client";

import { useEffect, useState } from "react";

export default function SearchJournalistsPage() {
	const [beat, setBeat] = useState("");
	const [geography, setGeography] = useState("");
	const [seniority, setSeniority] = useState("");
	const [publication, setPublication] = useState("");
	const [results, setResults] = useState<any[]>([]);

	async function run() {
		const p = new URLSearchParams();
		if (beat) p.set("beat", beat);
		if (geography) p.set("geography", geography);
		if (seniority) p.set("seniority", seniority);
		if (publication) p.set("publication", publication);
		const res = await fetch(`/api/search/journalists?${p.toString()}`);
		const d = await res.json();
		if (d.ok) setResults(d.data);
	}

	useEffect(() => {
		run();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<main className="max-w-6xl mx-auto p-8">
			<h1 className="text-2xl font-semibold mb-4">Find Journalists</h1>
			<div className="grid grid-cols-4 gap-3 mb-4">
				<input className="border rounded px-3 py-2" placeholder="Beat" value={beat} onChange={(e) => setBeat(e.target.value)} />
				<input className="border rounded px-3 py-2" placeholder="Geography" value={geography} onChange={(e) => setGeography(e.target.value)} />
				<input className="border rounded px-3 py-2" placeholder="Seniority" value={seniority} onChange={(e) => setSeniority(e.target.value)} />
				<input className="border rounded px-3 py-2" placeholder="Publication" value={publication} onChange={(e) => setPublication(e.target.value)} />
			</div>
			<button onClick={run} className="bg-black text-white px-4 py-2 rounded mb-4">Search</button>
			<div className="grid gap-3">
				{results.map((r) => (
					<div key={r.id} className="bg-white border rounded p-4">
						<div className="font-medium">{r.user?.name || r.user?.email}</div>
						<div className="text-sm text-gray-600">{r.publication} · {r.geography} · {r.seniority || ""}</div>
						<div className="text-xs text-gray-500 mt-1">Beats: {r.beats?.map((b: any) => b.beat).join(", ")}</div>
					</div>
				))}
			</div>
		</main>
	);
}