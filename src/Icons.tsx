import type { ReactNode } from "react";

type IconProps = { size?: number; className?: string };

function Svg({ size = 22, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

const stroke = { stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function IconHome(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" /></Svg>;
}
export function IconCheck(p: IconProps) {
  return <Svg {...p}><circle {...stroke} cx="12" cy="12" r="8.2" /><path {...stroke} d="m8.4 12.2 2.4 2.4 4.8-5" /></Svg>;
}
export function IconCalendar(p: IconProps) {
  return <Svg {...p}><rect {...stroke} x="4" y="5.5" width="16" height="14" rx="2" /><path {...stroke} d="M8 4v3.2M16 4v3.2M4 10h16" /></Svg>;
}
export function IconChart(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M5 19V10M12 19V5M19 19v-7" /></Svg>;
}
export function IconDumbbell(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M7 9v6M17 9v6M4.5 10.5v3M19.5 10.5v3M7 12h10" /></Svg>;
}
export function IconBook(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5z" /><path {...stroke} d="M5 5.5v16" /></Svg>;
}
export function IconFlame(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M12 3s2.2 3.1 2.2 5.4c0 1.3-.7 2.3-1.5 2.3S11 9.8 11 8.6C9.2 10.2 8 12.2 8 14.4 8 17.5 9.8 20 12 20s4-2.5 4-5.6c0-3.3-2.2-6.2-4-8.4z" /></Svg>;
}
export function IconTrophy(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M8 5h8v4.2A4 4 0 0 1 12 13a4 4 0 0 1-4-3.8z" /><path {...stroke} d="M8 6H5.5A2.5 2.5 0 0 0 8 9.2M16 6h2.5A2.5 2.5 0 0 1 16 9.2M10 17h4M12 13v4M9 20h6" /></Svg>;
}
export function IconStar(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="m12 4 2.2 4.6 5 .7-3.6 3.5.9 5.1L12 15.8 7.5 18l.9-5.1L4.8 9.3l5-.7z" /></Svg>;
}
export function IconPages(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M7 4.5h8.5A2.5 2.5 0 0 1 18 7v12.5H8.5A2.5 2.5 0 0 1 6 17V6.5" /><path {...stroke} d="M9 8.5h6M9 12h6M9 15.5h4" /></Svg>;
}
export function IconScale(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M12 4v3M7 20h10M8 7h8l2.5 6.5a3.2 3.2 0 0 1-6.2 0L12 10l-.3 3.5a3.2 3.2 0 0 1-6.2 0z" /></Svg>;
}
export function IconTimer(p: IconProps) {
  return <Svg {...p}><circle {...stroke} cx="12" cy="13" r="7.2" /><path {...stroke} d="M12 13V9.5M10 3.8h4" /></Svg>;
}
export function IconLeaf(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M5 19c8 0 13-6.2 13-14-7.5 0-13 5.2-13 14z" /><path {...stroke} d="M8.5 15.5 14 10" /></Svg>;
}
export function IconSettings(p: IconProps) {
  return <Svg {...p}><path {...stroke} d="M5 7h14M5 12h14M5 17h14" /><circle cx="9" cy="7" r="1.7" fill="currentColor" /><circle cx="15" cy="12" r="1.7" fill="currentColor" /><circle cx="10" cy="17" r="1.7" fill="currentColor" /></Svg>;
}
