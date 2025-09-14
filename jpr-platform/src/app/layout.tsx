import type { Metadata } from "next";
import "./globals.css";
import { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
	title: "JPR Platform",
	description: "Journalist–PR Coordination Platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<body className="min-h-screen bg-gray-50 text-gray-900">
				<header className="border-b bg-white">
					<nav className="max-w-6xl mx-auto px-6 py-3 flex gap-4 text-sm">
						<Link href="/" className="font-semibold">JPR</Link>
						<Link href="/compose">Compose</Link>
						<Link href="/inbox">Inbox</Link>
						<Link href="/releases">Releases</Link>
						<Link href="/search/journalists">Find Journalists</Link>
						<Link href="/search/prs">Find PRs</Link>
						<Link href="/call-for-inputs/new">Call for Inputs</Link>
						<div className="ml-auto flex gap-3">
							<Link href="/login">Login</Link>
						</div>
					</nav>
				</header>
				{children}
			</body>
		</html>
	);
}