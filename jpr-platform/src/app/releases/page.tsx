"use client";

import { useEffect, useState } from "react";

export default function ReleasesPage() {
	const [items, setItems] = useState<any[]>([]);
	useEffect(() => {
		fetch("/api/releases").then(async (r) => {
			const d = await r.json();
			if (d.ok) setItems(d.data);
		});
	}, []);
	return (
		<main className="max-w-4xl mx-auto p-8">
			<h1 className="text-2xl font-semibold mb-4">Press Release Repository</h1>
			<div className="grid gap-4">
				{items.map((p) => (
					<article key={p.id} className="bg-white border rounded p-4">
						<h2 className="font-medium">{p.title}</h2>
						<p className="text-sm text-gray-700 mt-1">{p.summary}</p>
						<div className="text-xs text-gray-500 mt-2">{new Date(p.createdAt).toLocaleString()}</div>
					</article>
				))}
			</div>
		</main>
	);
}