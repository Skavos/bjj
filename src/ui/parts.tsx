import { memo, useEffect, useState, type ReactNode } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, History, PersonStanding } from 'lucide-react';
import { COLS, ROWS_, type Line } from '../core/cloth';
import { trainingsSince } from '../core/belt';
import { ROWS, sideOf, spot, type SpotId } from '../core/spots';
import type { Belt, BeltColor, Training } from '../core/types';
import { Figure } from './Figures';
import { back, go } from './router';

const C = 13;
const W = COLS * C;
const H = ROWS_ * C;
const GAP = C * 0.24;

const Seam = ({ line }: { line: Line }) => (
  <path
    d={line.down ? `M${line.at * C} 0V${H}` : `M0 ${line.at * C}H${W}`}
    stroke={line.gold ? 'var(--focus)' : 'var(--on-cloth)'}
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeDasharray={`${C - GAP} ${C + GAP}`}
    strokeDashoffset={-GAP / 2 - (line.shifted ? C : 0)}
  />
);

/** `sew`: this seam is drawn while you look, once. */
export const Cloth = memo(function Cloth({ lines, sew }: { lines: readonly Line[]; sew?: number | undefined }) {
  const gold = lines.filter((l) => l.gold).length;
  const newest = sew === undefined ? undefined : lines[sew];
  const label = lines.length ? `Stoff mit ${lines.length} ${lines.length === 1 ? 'Naht' : 'Nähten'}${gold ? `, ${gold} davon gelb` : ''}` : 'Stoff, noch ohne Naht';
  return (
    <div className="relative bg-cloth">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={label}>
        <defs>
          <pattern id="chalk" width={C} height={C} patternUnits="userSpaceOnUse" x={-C / 2} y={-C / 2}>
            <circle cx={C / 2} cy={C / 2} r={0.9} fill="var(--on-cloth)" opacity={0.34} />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#chalk)" />
        {lines.filter((l) => l !== newest).map((l) => <Seam key={`${l.down}${l.at}`} line={l} />)}
      </svg>
      {newest && (
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className={`absolute inset-0 block w-full ${newest.down ? 'sew-down' : 'sew-across'}`}>
          <Seam line={newest} />
        </svg>
      )}
    </div>
  );
});

const DYED: Record<BeltColor, string> = { white: '#f8f7f2', blue: '#2f62cf', purple: '#6d3fa3', brown: '#6b4425', black: '#17181c' };
/** The end of the real belt: color, bar and stripes. The seams run through, unlike those of the main button. */
export const BeltStrip = ({ belt, small = false }: { belt: Belt; small?: boolean }) => (
  <span aria-hidden className={small ? 'belt-strip belt-small' : 'belt-strip'} style={{ backgroundColor: DYED[belt.color] }}>
    <span className={`belt-bar ${belt.color === 'black' ? 'bg-[#b3202a]' : 'bg-[#17181c]'}`}>
      {Array.from({ length: belt.stripes }, (_, i) => <span key={i} className="h-full w-[9px] bg-[#f8f7f2]" />)}
    </span>
  </span>
);
export const sinceStripe = (ordered: readonly Training[], belt: Belt): string | undefined => {
  const n = trainingsSince(ordered, belt);
  return n === undefined ? undefined : `${n} ${n === 1 ? 'Training' : 'Trainings'} seit dem letzten Streifen`;
};

/** Yellow, wherever the focus is meant. */
export const FocusTag = ({ children = 'Fokus' }: { children?: ReactNode }) => (
  <span className="inline-block rounded-[3px] bg-focus px-2 py-0.5 text-sm font-bold text-on-focus">{children}</span>
);

/** The same head for „Heute“ and for a position: picture, name, one line. */
export const Hero = ({ at, tag, name, line, left, right, small = false, sewn }: { at: SpotId; /** A training just entered: its seam runs along the edge. */ sewn?: Training | undefined; tag?: ReactNode; name: ReactNode; line?: ReactNode; left?: ReactNode; right?: ReactNode; small?: boolean }) => (
  <div className="on-the-cloth relative px-4 pb-5 pt-[calc(12px+env(safe-area-inset-top))]">
    <div className="flex min-h-12 items-center gap-1">
      {left}
      {tag}
      <span className="ml-auto">{right}</span>
    </div>
    <Figure at={at} className={small ? 'w-[min(58vw,34vh,240px)]' : 'mt-1 w-[min(76vw,42vh,330px)]'} />
    <div className="mt-3">{name}</div>
    {line && <p className="mt-1 text-on-cloth-2">{line}</p>}
    {sewn && (
      <svg aria-hidden className="sew-across absolute inset-x-0 bottom-1.5 h-1.5 w-full">
        <line x1="3" y1="3" x2="100%" y2="3" stroke={sewn.reached === 'worked' ? 'var(--focus)' : 'var(--on-cloth)'} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="17 14" />
      </svg>
    )}
  </div>
);
export const bigName = 'patch-type text-[min(1.875rem,9.5vw)]';

/** Share of the last trainings, everywhere the same. */
export const Share = ({ n, of }: { n: number; of: number }) => (
  <span aria-hidden className="block h-2 w-full bg-tile"><span className="block h-full bg-[var(--me)]" style={{ width: `${(n / of) * 100}%` }} /></span>
);

/** All positions as pictures, in the order of a round: from standing down to the ground. Tap = it was here. */
export function Tiles({ marked, onTap }: { marked: readonly SpotId[]; onTap: (s: SpotId) => void }) {
  const tile = (id: SpotId, wide = false) => {
    const on = marked.includes(id);
    return (
      <button key={id} type="button" aria-label={spot(id).name} aria-pressed={on} onClick={() => onTap(id)} className={`pick @container ${wide ? 'col-span-2' : ''}`}>
        <span className="flex flex-col items-center justify-center gap-x-2 py-1 @min-[7.5rem]:flex-row">
          <Figure at={id} className="w-[62px] shrink-0" />
          {!wide && <span className="text-[min(0.875rem,5.4vw)] leading-tight">{sideOf(id)}</span>}
        </span>
        {on && <Tick />}
      </button>
    );
  };
  return (
    <div className="grid grid-cols-[fit-content(38%)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-1.5">
      {ROWS.map((r) => (
        <div key={r.name} className="contents">
          <span className="pr-1.5 text-[0.9375rem] font-semibold leading-tight">{r.name}</span>
          {tile(r.under, !r.over)}
          {r.over && tile(r.over)}
        </div>
      ))}
    </div>
  );
}
const Tick = () => <Check aria-hidden size={15} strokeWidth={3.5} className="absolute right-1 top-1" />;

/** Pick one, tap again to take it back. */
export function Choice<T extends string>({ label, of, value, onPick, five = false }: { five?: boolean; label: string; of: readonly (readonly [T, string])[]; value: T | undefined; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="@container">
      <div className={`grid grid-cols-[repeat(auto-fit,minmax(min(5.5rem,100%),1fr))] gap-1.5 ${five ? '@min-[23rem]:grid-cols-5' : ''}`}>
        {of.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)} className="pick px-1 text-[0.9375rem] leading-tight">
            {text}
            {value === v && <Tick />}
          </button>
        ))}
      </div>
    </div>
  );
}

export const Header = ({ title, fallback, children }: { title: string; fallback?: string; children?: ReactNode }) => (
  <header className="flex flex-wrap items-center gap-1 px-4 pb-3 pt-[calc(12px+env(safe-area-inset-top))]">
    {fallback && <BackButton to={fallback} />}
    <h1 className="patch-type flex min-h-12 min-w-min flex-1 items-center text-[min(1.75rem,9.5vw)]">{title}</h1>
    {children}
  </header>
);
export const BackButton = ({ to }: { to: string }) => (
  <button aria-label="Zurück" className="-ml-3 grid size-12 shrink-0 place-items-center" onClick={() => back(to)}><ChevronLeft size={26} /></button>
);

const TABS = [['heute', 'Heute', CalendarDays], ['positionen', 'Positionen', PersonStanding], ['trainings', 'Trainings', History]] as const;
export const Nav = ({ at }: { at: string }) => (
  <nav className="grid grid-cols-3 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)]">
    {TABS.map(([to, name, Icon]) => (
      <button key={to} aria-current={at === to ? 'page' : undefined} onClick={() => at !== to && go(to)} className={`flex min-h-15 flex-col items-center justify-center gap-0.5 text-[min(0.8125rem,5vw)] ${at === to ? 'font-bold' : 'text-muted'}`}>
        <Icon size={22} strokeWidth={at === to ? 2.4 : 1.8} aria-hidden />
        {name}
      </button>
    ))}
  </nav>
);

/** Fixed foot: the main action, always at the same place, and the navigation. Hidden while typing. */
export function Foot({ action, nav }: { action?: ReactNode; nav?: string }) {
  const typing = useTyping();
  return (
    <footer className={`${typing ? '' : 'sticky'} bottom-0 z-20 mt-auto bg-bg ${nav || typing ? '' : 'border-t border-line'}`}>
      {action && <div className={`px-4 pt-2 ${nav ? 'pb-3' : 'pb-[calc(16px+env(safe-area-inset-bottom))]'}`}>{action}</div>}
      {nav && !typing && <Nav at={nav} />}
    </footer>
  );
}

/** With the keyboard open, a fixed bar would cover what is being typed. */
function useTyping(): boolean {
  const [on, set] = useState(false);
  useEffect(() => {
    const look = () => set(document.activeElement?.matches('textarea, input:not([type=date]):not([type=file])') ?? false);
    const later = () => window.setTimeout(look, 60);
    document.addEventListener('focusin', look);
    document.addEventListener('focusout', later);
    return () => {
      document.removeEventListener('focusin', look);
      document.removeEventListener('focusout', later);
    };
  }, []);
  return on;
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-8 px-4 [.on-the-cloth+&]:mt-5 [header+&]:mt-1">
    <h2 className="mb-1.5 text-lg font-bold">{title}</h2>
    {children}
  </section>
);

export const Go = () => <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />;

export const IfThen = ({ when, then }: { when: string; then: string }) => (
  <><span className="text-muted">Wenn {when},</span> <strong className="font-bold">dann {then}.</strong></>
);
