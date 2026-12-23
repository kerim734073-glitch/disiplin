import type { ThemeId } from "./storage";

export type Theme = {
  id: ThemeId;
  name: string;
  dark: boolean;
  paper: string;
  paperEdge: string;
  ink: string;
  inkSoft: string;
  marker: string;
  good: string;
  todayRing: string;
  bg: string;
  fieldBg: string;
  line: string;
  orange: string;
  red: string;
  teal: string;
  gold: string;
  purple: string;
  blue: string;
  accentA: string;
  accentB: string;
  accentC: string;
  headerFrom: string;
  headerMid: string;
  headerTo: string;
  tabBar: string;
};

export const THEMES: Theme[] = [
  {
    id: "sicak",
    name: "Sıcak",
    dark: false,
    paper: "#fbf6ea",
    paperEdge: "#e3d6bb",
    ink: "#2b2419",
    inkSoft: "#6e6250",
    marker: "#c8322a",
    good: "#1f8a55",
    todayRing: "#d98a12",
    bg: "#f4ead6",
    fieldBg: "#fffdf7",
    line: "#f0e7d3",
    orange: "#e8641b",
    red: "#d93a2f",
    teal: "#0f8f78",
    gold: "#c98a00",
    purple: "#6d55d6",
    blue: "#2474c9",
    accentA: "#d9602f",
    accentB: "#2b8a6e",
    accentC: "#6f63b5",
    headerFrom: "#ffd9b8",
    headerMid: "#fff1d6",
    headerTo: "#d9f1e8",
    tabBar: "rgba(232,100,27,0.10)",
  },
  {
    id: "karanlik",
    name: "Karanlık",
    dark: true,
    paper: "#2a2620",
    paperEdge: "#4a4236",
    ink: "#f1e9d8",
    inkSoft: "#bfb39c",
    marker: "#ff6b5e",
    good: "#5cc08f",
    todayRing: "#f2b544",
    bg: "#1a1713",
    fieldBg: "#1f1c17",
    line: "#36302a",
    orange: "#ff9a52",
    red: "#ff6f61",
    teal: "#4fd1b5",
    gold: "#f6c453",
    purple: "#b3a4f5",
    blue: "#6cb6ff",
    accentA: "#f08a5d",
    accentB: "#6cc0a4",
    accentC: "#a79be0",
    headerFrom: "#5a3018",
    headerMid: "#3a2a1c",
    headerTo: "#233a33",
    tabBar: "rgba(255,154,82,0.14)",
  },
  {
    id: "sakin",
    name: "Sakin",
    dark: false,
    paper: "#f7f4ee",
    paperEdge: "#ddd4c4",
    ink: "#2c3330",
    inkSoft: "#66706b",
    marker: "#b85c4a",
    good: "#3d7a62",
    todayRing: "#c4a15a",
    bg: "#eef1ec",
    fieldBg: "#fffcf7",
    line: "#e6e0d4",
    orange: "#c4784a",
    red: "#b85c4a",
    teal: "#3d7a62",
    gold: "#a8883e",
    purple: "#6d6a8a",
    blue: "#4d7388",
    accentA: "#c4784a",
    accentB: "#3d7a62",
    accentC: "#6d6a8a",
    headerFrom: "#e7efe8",
    headerMid: "#f4f1ea",
    headerTo: "#e4ece8",
    tabBar: "rgba(61,122,98,0.10)",
  },
  {
    id: "kontrast",
    name: "Yüksek kontrast",
    dark: false,
    paper: "#ffffff",
    paperEdge: "#111111",
    ink: "#000000",
    inkSoft: "#222222",
    marker: "#b00000",
    good: "#006600",
    todayRing: "#000000",
    bg: "#ffffff",
    fieldBg: "#ffffff",
    line: "#000000",
    orange: "#9a3b00",
    red: "#9b0000",
    teal: "#005c4b",
    gold: "#6b4e00",
    purple: "#3b2a8a",
    blue: "#003d99",
    accentA: "#9a3b00",
    accentB: "#005c4b",
    accentC: "#3b2a8a",
    headerFrom: "#ffffff",
    headerMid: "#ffffff",
    headerTo: "#f2f2f2",
    tabBar: "#f2f2f2",
  },
];

export function themeById(id: ThemeId): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function tint(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}
