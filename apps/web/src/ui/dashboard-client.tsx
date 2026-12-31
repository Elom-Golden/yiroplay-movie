'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Globe, Languages, MapPinned, Megaphone, Tags,
  ChartColumn, Clapperboard, CloudUpload, Film, FolderOpen, LayoutDashboard, ReceiptText, SlidersHorizontal, Users, type LucideIcon,
} from 'lucide-react';
import { cn } from './primitives';

export type DashKind = 'pro' | 'admin';

const ICONS: Record<string, LucideIcon> = { LayoutDashboard, Film, CloudUpload, ChartColumn, FolderOpen, Users, Clapperboard, ReceiptText, SlidersHorizontal, Tags, Megaphone, Globe, Languages, MapPinned };

export interface NavItem { href: string; label: string; icon: keyof typeof ICONS; count?: number; exact?: boolean }

function isOn(path: string, item: NavItem) {
  if (item.exact) return path === item.href;
  return path === item.href || path.startsWith(`${item.href}/`);
}

/** Navigation des espaces producteur et administration : verticale sur ordinateur, horizontale sur mobile. */
export function DashNav({ items }: { items: NavItem[] }) {
  // usePathname lit l'URL : à placer dans un <Suspense> (fallback : DashNav avec path=null)
  return <DashNavView items={items} path={usePathname()} />;
}

export function DashNavView({ items, path }: { items: NavItem[]; path: string | null }) {
  // l'élément le plus spécifique l'emporte (« Soumettre une œuvre » plutôt que « Mes productions »)
  const active = path === null ? undefined : items.filter((i) => isOn(path, i)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Navigation de l’espace" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((i) => {
        const Icon = ICONS[i.icon];
        const on = i.href === active;
        return (
          <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined}
            className={cn('flex shrink-0 items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] transition-colors',
              on ? 'bg-ember/12 font-bold text-ivory [&>svg]:text-ember' : 'font-medium text-sand hover:bg-white/5 hover:text-ivory')}>
            <Icon className="size-[17px]" aria-hidden="true" />
            {i.label}
            {!!i.count && <span className="ml-auto rounded-full bg-ember px-[7px] py-px text-[11px] font-extrabold text-ink" aria-label={`${i.count} en attente`}>{i.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
