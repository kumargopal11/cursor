"use client";

import { useEffect, useState } from "react";

export default function SearchPRsPage() {
	const [brand, setBrand] = useState("");
	const [sector, setSector] = useState("");
	const [spokesperson, setSpokesperson] = useState(false);
	const [verified, setVerified] = useState(false);
	const [results, setResults] = useState<any[]>([]);

	async function run() {
		const p = new URLSearchParams();
		if (brand) p.set("brand", brand);
		if (sector) p.set("sector", sector);
		if (spokesperson) p.set("spokesperson", "true");
		if (verified) p.set("verified", "true");
		const res = await fetch(`/api/search/prs?${p.toString()}`);
		const d = await res.json();
		if (d.ok) setResults(d.data);
	}

	useEffect(() => {
		run();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<main className="max-w-6xl mx-auto p-8">
			<h1 className="text-2xl font-semibold mb-4">Find PR Professionals</h1>
			<div className="grid grid-cols-4 gap-3 mb-4">
				<input className="border rounded px-3 py-2" placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
				<input className="border rounded px-3 py-2" placeholder="Sector" value={sector} onChange={(e) => setSector(e.target.value)} />
				<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={spokesperson} onChange={(e) => setSpokesperson(e.target.checked)} /> Spokesperson available</label>
				<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> Verified only</label>
			</div>
			<button onClick={run} className="bg-black text-white px-4 py-2 rounded mb-4">Search</button>
			<div className="grid gap-3">
				{results.map((r) => (
					<div key={r.id} className="bg-white border rounded p-4">
						<div className="font-medium">{r.user?.name || r.user?.email}</div>
						<div className="text-sm text-gray-600">{r.agency || "Independent"} · {r.sector || ""} {r.spokespersonAvailable ? "· Spokesperson" : ""}</div>
						<div className="text-xs text-gray-500 mt-1">Brands: {r.brands?.map((b: any) => b.brand).join(", ")}</div>
					</div>
				))}
			</div>
		</main>
	);
}