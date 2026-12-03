import { ChartColumn, ClipboardList, House, Settings, Shapes, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Басты бет", short: "Басты", icon: House },
  { href: "/tests", label: "Тесттер", short: "Тесттер", icon: ClipboardList },
  { href: "/topics", label: "Тақырыптар", short: "Тақырып", icon: Shapes },
  { href: "/results", label: "Нәтижелер", short: "Нәтиже", icon: ChartColumn },
  { href: "/settings", label: "Баптаулар", short: "Баптау", icon: Settings },
];

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
