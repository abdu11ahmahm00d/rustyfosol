export type Batch = {
  id: string;
  label: string;
  sheet: string;
  initialKg: number;
  finalKg: number;
  massLossPct: number;
  moisture: number;
  centreId: string;
  centreName: string;
  district: string;
  grade: number;
  days: number;
  temp: number;
  humidity: number;
  priceIndex: number;
};

const raw = [
  { id: "boro-2015-t1", label: "Boro 2015 · T1", sheet: "Boro 2015", initialKg: 300, finalKg: 254.33, moisture: 24.2, centreId: "CXB-07", centreName: "Cox's Bazar Sadar", district: "Cox's Bazar", grade: 2, days: 6, temp: 32, humidity: 84, priceIndex: 0.94 },
  { id: "boro-2015-t2", label: "Boro 2015 · T2", sheet: "Boro 2015", initialKg: 440, finalKg: 394.53, moisture: 20, centreId: "CXB-14", centreName: "Ramu", district: "Cox's Bazar", grade: 1, days: 3, temp: 29, humidity: 76, priceIndex: 1.02 },
  { id: "boro-2015-t3", label: "Boro 2015 · T3", sheet: "Boro 2015", initialKg: 400, finalKg: 351.25, moisture: 21.6, centreId: "CXB-22", centreName: "Teknaf", district: "Cox's Bazar", grade: 2, days: 5, temp: 31, humidity: 80, priceIndex: 0.99 },
  { id: "aman-2016-jessore", label: "Aman 2016 · Sadar Jessore", sheet: "Aman 2016", initialKg: 547.3, finalKg: 458.2, moisture: 27.1, centreId: "CXB-31", centreName: "Ukhiya", district: "Cox's Bazar", grade: 2, days: 9, temp: 33, humidity: 88, priceIndex: 0.91 },
  { id: "aman-2016-shamgonj-1", label: "Aman 2016 · KB Shamgonj 1", sheet: "Aman 2016", initialKg: 524.5, finalKg: 453.27, moisture: 24.64, centreId: "CXB-44", centreName: "Chakaria", district: "Cox's Bazar", grade: 2, days: 4, temp: 30, humidity: 72, priceIndex: 1.05 },
  { id: "aman-2016-chatal", label: "Aman 2016 · Shamgonj Chatal", sheet: "Aman 2016", initialKg: 531.33, finalKg: 463.1, moisture: 23.86, centreId: "CXB-58", centreName: "Pekua", district: "Cox's Bazar", grade: 1, days: 2, temp: 28, humidity: 68, priceIndex: 1.01 },
  { id: "boro-2016-mymensingh", label: "Boro 2016 · Mymensingh T1", sheet: "Boro 2016 field", initialKg: 500, finalKg: 423.4, moisture: 25.4, centreId: "KUR-02", centreName: "Kurigram Sadar", district: "Kurigram", grade: 3, days: 7, temp: 34, humidity: 86, priceIndex: 0.96 },
];

export const BATCHES: Batch[] = raw.map((b) => ({
  ...b,
  massLossPct: Math.round(((b.initialKg - b.finalKg) / b.initialKg) * 1000) / 10,
}));

export type Buyer = {
  id: string;
  name: string;
  kind: string;
  distanceKm: number;
  coldSlot: boolean;
  grades: number[];
  region: "cxb" | "kurigram";
  note: string;
};

export const BUYERS: Buyer[] = [
  { id: "b-cold-depot", name: "Cox's Bazar cold-chain depot", kind: "Cold store + consolidator", distanceKm: 11, coldSlot: true, grades: [1, 2], region: "cxb", note: "Accepts A and B, books a cold slot on arrival." },
  { id: "b-ramu-mandi", name: "Ramu wholesale mandi", kind: "Wholesale market", distanceKm: 24, coldSlot: false, grades: [1, 2, 3], region: "cxb", note: "Takes any grade, but has no cold chain past the first day." },
  { id: "b-ctg-port", name: "Chattogram port consolidator", kind: "Port consolidator", distanceKm: 152, coldSlot: true, grades: [1], region: "cxb", note: "Grade A export lot only. Long haul, cold chain included." },
  { id: "b-teknaf-trader", name: "Teknaf local trader", kind: "Local trader", distanceKm: 6, coldSlot: false, grades: [1, 2, 3], region: "cxb", note: "Fastest pickup. Pays on the spot, no cold chain." },
  { id: "b-kurigram-depot", name: "Kurigram district depot", kind: "District depot", distanceKm: 38, coldSlot: true, grades: [1, 2, 3], region: "kurigram", note: "Only cold-chain buyer in the Kurigram cluster." },
];

export type NetworkNode = { id: string; x: number; y: number; district: string; region: "cxb" | "kurigram" };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildNetwork(): NetworkNode[] {
  const rand = seeded(20261201);
  const nodes: NetworkNode[] = [];
  for (let i = 1; i <= 62; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 40 + rand() * 95;
    nodes.push({
      id: `CXB-${String(i).padStart(2, "0")}`,
      x: Number((205 + Math.cos(angle) * radius).toFixed(1)),
      y: Number((205 + Math.sin(angle) * radius * 0.78).toFixed(1)),
      district: "Cox's Bazar",
      region: "cxb",
    });
  }
  for (let i = 1; i <= 4; i++) {
    const angle = rand() * Math.PI * 2;
    nodes.push({
      id: `KUR-${String(i).padStart(2, "0")}`,
      x: Number((520 + Math.cos(angle) * 34).toFixed(1)),
      y: Number((92 + Math.sin(angle) * 26).toFixed(1)),
      district: "Kurigram",
      region: "kurigram",
    });
  }
  return nodes;
}

export const NETWORK = buildNetwork();

export const HUBS = {
  cxb: { x: 205, y: 205, label: "Cox's Bazar hub" },
  kurigram: { x: 520, y: 92, label: "Kurigram hub" },
} as const;

export const BUYER_POINTS: Record<string, { x: number; y: number }> = {
  "b-cold-depot": { x: 262, y: 138 },
  "b-ramu-mandi": { x: 142, y: 258 },
  "b-ctg-port": { x: 600, y: 250 },
  "b-teknaf-trader": { x: 214, y: 314 },
  "b-kurigram-depot": { x: 560, y: 60 },
};

export const DEMO_SERIES = {
  weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
  lossPct: [38.4, 36.9, 37.5, 34.2, 33.8, 31.4, 30.9, 29.6],
};

export const PROVENANCE = {
  phlil: {
    name: "Feed the Future Innovation Lab for the Reduction of Post-Harvest Loss — Bangladesh",
    host: "Harvard Dataverse (IFPRI)",
    doi: "10.7910/DVN/5ECY83",
    licence: "CC0 1.0",
    retrieved: "2026-11-28",
  },
  wfp: {
    name: "WFP Bangladesh — Addressing Post-Harvest Food Losses in Bangladesh (2025)",
    host: "Hosted by the Centre for Policy Dialogue",
    url: "https://cpd.org.bd/resources/2025/09/WFP_-Addressing-Post-Harvest-Food-Losses-in-Bangladesh.pdf",
    band: "25% to over 40%",
  },
} as const;
