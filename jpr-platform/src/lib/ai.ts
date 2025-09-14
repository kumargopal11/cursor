export function summarizeText(text: string, maxLen = 200): string {
	const clean = text.replace(/\s+/g, " ").trim();
	return clean.length > maxLen ? clean.slice(0, maxLen - 1) + "…" : clean;
}

const BEAT_KEYWORDS: Record<string, string[]> = {
	"Technology": ["ai", "startup", "software", "hardware", "app", "saas", "cloud", "cyber"],
	"Business": ["earnings", "ipo", "revenue", "funding", "market", "merger", "acquisition"],
	"Health": ["health", "medical", "biotech", "vaccine", "pharma"],
	"Climate": ["climate", "sustainability", "emissions", "solar", "wind"],
};

export function autoTagBeats(text: string): string[] {
	const lower = text.toLowerCase();
	const tags = new Set<string>();
	for (const [beat, kws] of Object.entries(BEAT_KEYWORDS)) {
		if (kws.some((k) => lower.includes(k))) tags.add(beat);
	}
	return Array.from(tags).slice(0, 5);
}

const SECTOR_KEYWORDS: Record<string, string[]> = {
	"SaaS": ["saas", "subscription", "b2b"],
	"Fintech": ["fintech", "payments", "banking", "crypto"],
	"Consumer": ["retail", "brand", "consumer", "ecommerce"],
};

export function autoTagSectors(text: string): string[] {
	const lower = text.toLowerCase();
	const tags = new Set<string>();
	for (const [sector, kws] of Object.entries(SECTOR_KEYWORDS)) {
		if (kws.some((k) => lower.includes(k))) tags.add(sector);
	}
	return Array.from(tags).slice(0, 5);
}