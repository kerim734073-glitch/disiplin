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
    name: "Sarı",
    dark: false,
    paper: "#fff8e4",
    paperEdge: "#ead7a0",
    ink: "#2a220f",
    inkSoft: "#6d5c32",
    marker: "#c2412d",
    good: "#1f8a4c",
    todayRing: "#d39a12",
    bg: "#f6e7b0",
    fieldBg: "#fffdf4",
    line: "#efe0b4",
    orange: "#d99212",
    red: "#c94432",
    teal: "#1b8a72",
    gold: "#c49212",
    purple: "#6a58c4",
    blue: "#2a6fad",
    accentA: "#d07a18",
    accentB: "#1b8a72",
    accentC: "#6a58c4",
    headerFrom: "#ffe38a",
    headerMid: "#fff3c4",
    headerTo: "#f3e2a0",
    tabBar: "#fff8e4",
  },
  {
    id: "karanlik",
    name: "Karanlık",
    dark: true,
    paper: "#2a2418",
    paperEdge: "#4a3f28",
    ink: "#f7edd4",
    inkSoft: "#cbb98a",
    marker: "#ff7a68",
    good: "#5dca8d",
    todayRing: "#f0c14a",
    bg: "#17140e",
    fieldBg: "#211c13",
    line: "#3a3222",
    orange: "#f0b43a",
    red: "#ff7a68",
    teal: "#4fd0b4",
    gold: "#f0c14a",
    purple: "#b7a8f2",
    blue: "#7eb6f0",
    accentA: "#f0a35a",
    accentB: "#4fd0b4",
    accentC: "#b7a8f2",
    headerFrom: "#4a3814",
    headerMid: "#2f2716",
    headerTo: "#243028",
    tabBar: "#2a2418",
  },
  {
    id: "sakin",
    name: "Sakin",
    dark: false,
    paper: "#f8f6f1",
    paperEdge: "#d9d2c4",
    ink: "#24302c",
    inkSoft: "#5c6862",
    marker: "#b85c4a",
    good: "#2f7a60",
    todayRing: "#b8923e",
    bg: "#eef2ee",
    fieldBg: "#fffcf8",
    line: "#e4ddd0",
    orange: "#c4843a",
    red: "#b85c4a",
    teal: "#2f7a60",
    gold: "#a8883e",
    purple: "#646086",
    blue: "#3f6d82",
    accentA: "#c4843a",
    accentB: "#2f7a60",
    accentC: "#646086",
    headerFrom: "#e4efe8",
    headerMid: "#f6f3ec",
    headerTo: "#e7eee8",
    tabBar: "#f8f6f1",
  },
  {
    id: "kontrast",
    name: "Yüksek kontrast",
    dark: false,
    paper: "#ffffff",
    paperEdge: "#111111",
    ink: "#000000",
    inkSoft: "#1a1a1a",
    marker: "#9b0000",
    good: "#005c00",
    todayRing: "#000000",
    bg: "#ffffff",
    fieldBg: "#ffffff",
    line: "#111111",
    orange: "#8a3d00",
    red: "#9b0000",
    teal: "#004d40",
    gold: "#5c4300",
    purple: "#2f2278",
    blue: "#003580",
    accentA: "#8a3d00",
    accentB: "#004d40",
    accentC: "#2f2278",
    headerFrom: "#fff4b8",
    headerMid: "#ffffff",
    headerTo: "#f3f3f3",
    tabBar: "#ffffff",
  },
];

export function themeById(id: ThemeId): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function tint(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}
