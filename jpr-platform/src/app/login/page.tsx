"use client";

import { useState } from "react";

type Role = "JOURNALIST" | "PR";

export default function LoginPage() {
	const [step, setStep] = useState<"request" | "verify">("request");
	const [email, setEmail] = useState("");
	const [role, setRole] = useState<Role>("JOURNALIST");
	const [code, setCode] = useState("");
	const [devCode, setDevCode] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function requestOtp() {
		setLoading(true);
		setError("");
		setDevCode(null);
		const res = await fetch("/api/auth/request-otp", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, role }),
		});
		const data = await res.json();
		if (!res.ok) {
			setError(data.error || "Failed to request code");
		} else {
			if (data.devCode) setDevCode(data.devCode);
			setStep("verify");
		}
		setLoading(false);
	}

	async function verifyOtp() {
		setLoading(true);
		setError("");
		const res = await fetch("/api/auth/verify-otp", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, role, code }),
		});
		const data = await res.json();
		if (!res.ok) {
			setError(data.error || "Failed to verify code");
		} else {
			window.location.href = "/onboarding";
		}
		setLoading(false);
	}

	return (
		<main className="max-w-md mx-auto p-8 space-y-6">
			<h1 className="text-2xl font-semibold">Login</h1>
			<div className="space-y-2">
				<label className="block text-sm font-medium">Email</label>
				<input className="w-full border rounded px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
			</div>
			<div className="space-y-2">
				<label className="block text-sm font-medium">I am a</label>
				<select className="w-full border rounded px-3 py-2" value={role} onChange={(e) => setRole(e.target.value as Role)}>
					<option value="JOURNALIST">Journalist</option>
					<option value="PR">PR Professional</option>
				</select>
			</div>
			{step === "request" ? (
				<button onClick={requestOtp} disabled={loading} className="bg-black text-white px-4 py-2 rounded">{loading ? "Sending..." : "Send Code"}</button>
			) : (
				<div className="space-y-4">
					{devCode && <p className="text-sm text-gray-500">Dev code: {devCode}</p>}
					<label className="block text-sm font-medium">Code</label>
					<input className="w-full border rounded px-3 py-2" value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" />
					<div className="flex gap-2">
						<button onClick={verifyOtp} disabled={loading} className="bg-black text-white px-4 py-2 rounded">{loading ? "Verifying..." : "Verify & Continue"}</button>
						<button onClick={() => setStep("request")} className="px-3 py-2">Back</button>
					</div>
				</div>
			)}
			{error && <p className="text-sm text-red-600">{error}</p>}
		</main>
	);
}