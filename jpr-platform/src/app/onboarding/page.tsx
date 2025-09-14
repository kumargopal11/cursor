"use client";

import { useEffect, useState } from "react";

type Role = "JOURNALIST" | "PR";

export default function OnboardingPage() {
	const [role, setRole] = useState<Role | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		(async () => {
			try {
				const res = await fetch("/api/me");
				if (!res.ok) throw new Error("Not logged in");
				const data = await res.json();
				setRole(data.user.role);
			} catch (e: any) {
				setError(e.message);
			} finally {
				setLoading(false);
			}
		})();
	}, []);

	if (loading) return <main className="p-8">Loading...</main>;
	if (error) return <main className="p-8">{error}</main>;

	return (
		<main className="max-w-2xl mx-auto p-8 space-y-6">
			<h1 className="text-2xl font-semibold">Onboarding</h1>
			{role === "JOURNALIST" ? <JournalistForm /> : <PRForm />}
		</main>
	);
}

function JournalistForm() {
	const [publication, setPublication] = useState("");
	const [beat, setBeat] = useState("");
	const [beats, setBeats] = useState<string[]>([]);
	const [geography, setGeography] = useState("");
	const [workUrl, setWorkUrl] = useState("");
	const [works, setWorks] = useState<string[]>([]);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	function addBeat() {
		if (beat.trim()) setBeats((b) => [...b, beat.trim()]);
		setBeat("");
	}
	function addWork() {
		if (workUrl.trim()) setWorks((w) => [...w, workUrl.trim()]);
		setWorkUrl("");
	}
	async function onSave() {
		setSaving(true);
		setError("");
		const res = await fetch("/api/onboarding/journalist", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ publication, beats, geography, works }),
		});
		const data = await res.json();
		if (!res.ok) setError(data.error || "Failed to save");
		else window.location.href = "/";
		setSaving(false);
	}
	return (
		<section className="space-y-4">
			<div>
				<label className="block text-sm font-medium">Publication</label>
				<input className="w-full border rounded px-3 py-2" value={publication} onChange={(e) => setPublication(e.target.value)} />
			</div>
			<div>
				<label className="block text-sm font-medium">Beats</label>
				<div className="flex gap-2">
					<input className="flex-1 border rounded px-3 py-2" value={beat} onChange={(e) => setBeat(e.target.value)} />
					<button onClick={addBeat} className="px-3 py-2 border rounded">Add</button>
				</div>
				<div className="flex gap-2 flex-wrap mt-2">
					{beats.map((b, i) => (
						<span key={i} className="px-2 py-1 text-sm bg-gray-200 rounded">{b}</span>
					))}
				</div>
			</div>
			<div>
				<label className="block text-sm font-medium">Geography</label>
				<input className="w-full border rounded px-3 py-2" value={geography} onChange={(e) => setGeography(e.target.value)} />
			</div>
			<div>
				<label className="block text-sm font-medium">Recent work URLs</label>
				<div className="flex gap-2">
					<input className="flex-1 border rounded px-3 py-2" value={workUrl} onChange={(e) => setWorkUrl(e.target.value)} />
					<button onClick={addWork} className="px-3 py-2 border rounded">Add</button>
				</div>
				<ul className="list-disc ml-6 mt-2 text-sm">
					{works.map((u, i) => (
						<li key={i}>{u}</li>
					))}
				</ul>
			</div>
			<button onClick={onSave} disabled={saving} className="bg-black text-white px-4 py-2 rounded">{saving ? "Saving..." : "Finish"}</button>
			{error && <p className="text-sm text-red-600">{error}</p>}
		</section>
	);
}

function PRForm() {
	const [agency, setAgency] = useState("");
	const [brand, setBrand] = useState("");
	const [brands, setBrands] = useState<string[]>([]);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	function addBrand() {
		if (brand.trim()) setBrands((b) => [...b, brand.trim()]);
		setBrand("");
	}
	async function onSave() {
		setSaving(true);
		setError("");
		const res = await fetch("/api/onboarding/pr", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ agency, brands }),
		});
		const data = await res.json();
		if (!res.ok) setError(data.error || "Failed to save");
		else window.location.href = "/";
		setSaving(false);
	}
	return (
		<section className="space-y-4">
			<div>
				<label className="block text-sm font-medium">Agency</label>
				<input className="w-full border rounded px-3 py-2" value={agency} onChange={(e) => setAgency(e.target.value)} />
			</div>
			<div>
				<label className="block text-sm font-medium">Brands</label>
				<div className="flex gap-2">
					<input className="flex-1 border rounded px-3 py-2" value={brand} onChange={(e) => setBrand(e.target.value)} />
					<button onClick={addBrand} className="px-3 py-2 border rounded">Add</button>
				</div>
				<div className="flex gap-2 flex-wrap mt-2">
					{brands.map((b, i) => (
						<span key={i} className="px-2 py-1 text-sm bg-gray-200 rounded">{b}</span>
					))}
				</div>
			</div>
			<button onClick={onSave} disabled={saving} className="bg-black text-white px-4 py-2 rounded">{saving ? "Saving..." : "Finish"}</button>
			{error && <p className="text-sm text-red-600">{error}</p>}
		</section>
	);
}