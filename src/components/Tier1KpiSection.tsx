import { useEffect, useRef, useState } from 'react';
import { Calendar, Film, Info } from 'lucide-react';
import { formatViewingIndexPace, rewatchWord } from '../lib/analytics';
import { getYearColor } from '../lib/demoData';
import type { Tier1KPIResult, YearFilter } from '../types/cinelog';

interface Tier1KpiSectionProps {
  kpis: Tier1KPIResult;
  selectedYear: YearFilter;
}

export function Tier1KpiSection({ kpis, selectedYear }: Tier1KpiSectionProps) {
  const [uniqueInfoOpen, setUniqueInfoOpen] = useState(false);
  const [rewatchInfoOpen, setRewatchInfoOpen] = useState(false);
  const [indexInfoOpen, setIndexInfoOpen] = useState(false);
  const uniqueInfoRef = useRef<HTMLDivElement>(null);
  const rewatchInfoRef = useRef<HTMLDivElement>(null);
  const indexInfoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!uniqueInfoOpen && !rewatchInfoOpen && !indexInfoOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        uniqueInfoOpen &&
        uniqueInfoRef.current &&
        !uniqueInfoRef.current.contains(e.target as Node)
      ) {
        setUniqueInfoOpen(false);
      }
      if (
        rewatchInfoOpen &&
        rewatchInfoRef.current &&
        !rewatchInfoRef.current.contains(e.target as Node)
      ) {
        setRewatchInfoOpen(false);
      }
      if (
        indexInfoOpen &&
        indexInfoRef.current &&
        !indexInfoRef.current.contains(e.target as Node)
      ) {
        setIndexInfoOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUniqueInfoOpen(false);
        setRewatchInfoOpen(false);
        setIndexInfoOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [uniqueInfoOpen, rewatchInfoOpen, indexInfoOpen]);

  const yearLabel = selectedYear === 'all' ? 'За всё время' : `За ${selectedYear} год`;
  const yearDotColor =
    selectedYear === 'all' ? 'var(--palette-secondary)' : getYearColor(selectedYear);

  const repeatInJournal = Math.max(0, kpis.allTimeTotal - kpis.allTimeUnique);
  const uniqueVsNewDiff = kpis.allTimeUnique - kpis.allTimeNewCount;

  const uniqueRatio =
    kpis.allTimeTotal > 0 ? Math.round((kpis.allTimeUnique / kpis.allTimeTotal) * 100) : 100;
  const newRatio = kpis.yearTotal > 0 ? Math.round((kpis.yearNewCount / kpis.yearTotal) * 100) : 100;
  const monthPacePct = Math.min(100, Math.round(kpis.monthIndex * 100));
  const activeWeekSlots = Math.min(7, kpis.weekTotal);

  const indexYearLabel = selectedYear === 'all' ? 'Индекс за всё время' : 'Индекс за год';
  const indexDelta = kpis.monthIndex - kpis.yearIndex;
  const indexDeltaStr = `${indexDelta >= 0 ? '+' : '−'}${Math.abs(indexDelta).toFixed(2)}`;
  const yearIndexPace = formatViewingIndexPace(kpis.yearIndex);
  const monthIndexPace = formatViewingIndexPace(kpis.monthIndex);

  return (
    <section id="level-1" className="scroll-mt-24 space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-bold tracking-tight text-slate-200">KPI и индекс просмотра</h2>
      </div>

      {/* 4 Counter Cards with Micro-Indicators (B5) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Всего просмотрено */}
        <div className="rounded-2xl bg-card border border-line p-5 flex flex-col justify-between relative">
          <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#45d1c6]/10 blur-2xl" />
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">Всего просмотрено</span>
            <span className="p-1.5 rounded-lg bg-cardElevated border border-line text-slate-400">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {kpis.allTimeUnique}
            </span>
            <div ref={uniqueInfoRef} className="relative group inline-flex items-center">
              <button
                type="button"
                onClick={() => setUniqueInfoOpen((v) => !v)}
                aria-expanded={uniqueInfoOpen}
                aria-label="Что означает «уникальных»"
                className="inline-flex items-center gap-1 min-h-8 px-1.5 py-1 rounded-lg text-xs text-slate-300 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#45d1c6]"
              >
                <span className="underline decoration-dotted underline-offset-4 decoration-slate-400">
                  уникальных
                </span>
                <Info className="w-3.5 h-3.5 text-[#45d1c6]" aria-hidden="true" />
              </button>

              <div
                role="region"
                aria-label="Пояснение подсчёта уникальных фильмов"
                className={`absolute left-0 top-full mt-2 w-72 sm:w-80 p-3.5 rounded-xl bg-[#0b0e17] border border-lineStrong shadow-2xl z-30 text-xs leading-relaxed text-slate-300 transition-all duration-150 ease-out origin-top-left ${
                  uniqueInfoOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 -translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto'
                }`}
              >
                <div className="font-semibold text-white mb-1.5 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#45d1c6] shrink-0" aria-hidden="true" />
                  <span>Что считается уникальными фильмами</span>
                </div>
                <p className="text-slate-300">
                  Это количество разных фильмов в журнале:{' '}
                  <span className="font-semibold text-white tabular-nums">{kpis.allTimeUnique}</span>{' '}
                  из{' '}
                  <span className="font-semibold text-white tabular-nums">{kpis.allTimeTotal}</span>{' '}
                  просмотров
                  {repeatInJournal > 0
                    ? ` (${repeatInJournal} повторных записей тех же фильмов внутри архива)`
                    : ''}
                  .
                </p>
                {kpis.allTimeRewatches > 0 && uniqueVsNewDiff > 0 && (
                  <p className="mt-2 pt-2 border-t border-line text-slate-400">
                    Поэтому{' '}
                    <span className="text-slate-200 font-medium tabular-nums">
                      {kpis.allTimeUnique}
                    </span>{' '}
                    уникальных фильмов ≠{' '}
                    <span className="text-slate-200 font-medium tabular-nums">
                      {kpis.allTimeNewCount}
                    </span>{' '}
                    первых просмотров (без флага пересмотра ↺) — разница{' '}
                    <span className="text-[#45d1c6] font-medium tabular-nums">
                      {kpis.allTimeUnique} − {kpis.allTimeNewCount} = {uniqueVsNewDiff}
                    </span>{' '}
                    (плюс/минус многократные пересмотры) означает фильмы, которые ты пересмотрел
                    уже в рамках этого архива, но впервые видел ещё до него.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums text-slate-400">
              <span>Уникальность</span>
              <span className="text-[#45d1c6] font-medium">{uniqueRatio}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-canvas border border-line overflow-hidden">
              <div
                className="h-full rounded-full bg-[#45d1c6]"
                style={{ width: `${Math.max(4, uniqueRatio)}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-line/80 tabular-nums">
            всего {kpis.allTimeTotal} просмотров (с учётом пересмотров)
          </p>
        </div>

        {/* 2. За год + интерактивный бейдж пересмотров с поповером */}
        <div className="rounded-2xl bg-card border border-line p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">{yearLabel}</span>
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: yearDotColor }}
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {kpis.yearTotal}
            </span>
            <div ref={rewatchInfoRef} className="relative group">
              <button
                type="button"
                onClick={() => setRewatchInfoOpen((v) => !v)}
                aria-expanded={rewatchInfoOpen}
                aria-label={`Последние пересмотры: ${kpis.yearRewatches}`}
                className={
                  kpis.yearRewatches > 0
                    ? 'inline-flex items-center gap-1 min-h-8 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-[#d6b85a]/10 text-[#d6b85a] border border-[#d6b85a]/30 cursor-pointer transition-colors hover:bg-[#d6b85a]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6b85a]'
                    : 'inline-flex items-center gap-1 min-h-8 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-cardElevated text-slate-300 border border-line cursor-pointer hover:border-lineStrong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#45d1c6]'
                }
              >
                ↺ {kpis.yearRewatches} {rewatchWord(kpis.yearRewatches)}
              </button>

              <div
                role="region"
                aria-label="Последние пересмотры"
                className={`transition-all duration-150 ease-out origin-bottom absolute left-0 sm:left-auto sm:right-0 bottom-full mb-2 w-64 p-3.5 rounded-xl bg-[#0b0e17] border border-lineStrong shadow-2xl z-30 text-xs ${
                  rewatchInfoOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto'
                }`}
              >
                <div className="font-semibold text-slate-200 mb-2 flex items-center justify-between">
                  <span>Последние пересмотры</span>
                  <span className="tabular-nums text-[#d6b85a]">{kpis.yearRewatchPct}%</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {kpis.recentRewatches.length > 0 ? (
                    kpis.recentRewatches.map((r) => (
                      <li key={r.id} className="flex justify-between gap-2">
                        <span className="truncate text-slate-200">{r.title}</span>
                        <span className="tabular-nums text-slate-400 shrink-0">{r.dateLabel}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-400">Нет пересмотров</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums text-slate-400">
              <span>Новые vs пересмотры</span>
              <span className="text-slate-200">{newRatio}% новых</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#d6b85a]/35 overflow-hidden flex">
              <div className="h-full bg-[#f06292]" style={{ width: `${newRatio}%` }} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-line/80 tabular-nums">
            Новых фильмов: {kpis.yearNewCount}
          </p>
        </div>

        {/* 3. За месяц + бейдж пересмотров */}
        <div className="rounded-2xl bg-card border border-line p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">{kpis.activeMonthLabel}</span>
            <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {kpis.monthTotal}
            </span>
            <span
              className={
                kpis.monthRewatches > 0
                  ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-[#d6b85a]/10 text-[#d6b85a] border border-[#d6b85a]/30'
                  : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-cardElevated text-slate-300 border border-line'
              }
            >
              ↺ {kpis.monthRewatches} {rewatchWord(kpis.monthRewatches)}
            </span>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums text-slate-400">
              <span>Темп месяца к 1.00</span>
              <span className="text-[#45d1c6]">{kpis.monthIndex.toFixed(2)}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-canvas border border-line overflow-hidden">
              <div
                className="h-full rounded-full bg-[#45d1c6]"
                style={{ width: `${Math.max(4, monthPacePct)}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-line/80">
            {kpis.activeMonthSubtitle}
          </p>
        </div>

        {/* 4. За неделю + 7-дневный индикатор активности */}
        <div className="rounded-2xl bg-card border border-line p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">За неделю</span>
            <span className="text-xs tabular-nums text-slate-400">7 дней</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {kpis.weekTotal}
            </span>
            <span
              className={
                kpis.weekRewatches > 0
                  ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-[#d6b85a]/10 text-[#d6b85a] border border-[#d6b85a]/30'
                  : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs tabular-nums font-medium bg-cardElevated text-slate-300 border border-line'
              }
            >
              ↺ {kpis.weekRewatches} {rewatchWord(kpis.weekRewatches)}
            </span>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] tabular-nums text-slate-400">
              <span>Загрузка недели</span>
              <span>{activeWeekSlots} / 7 дн.</span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full ${
                    i < activeWeekSlots ? 'bg-[#f06292]' : 'bg-canvas border border-line'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-line/80">
            {kpis.weekRewatches === 0
              ? 'Без пересмотров за 7 дней'
              : `Включая ${kpis.weekRewatches} ${rewatchWord(kpis.weekRewatches)}`}
          </p>
        </div>
      </div>

      {/* 5. Минималистичная панель: Индекс просмотра (B5, без Gauge и бокового градиента, с поповером (i)) */}
      <div className="rounded-2xl bg-card border border-lineStrong p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-bold tracking-tight text-white">Индекс просмотра</h3>

            <div ref={indexInfoRef} className="relative group inline-flex items-center">
              <button
                type="button"
                onClick={() => setIndexInfoOpen((v) => !v)}
                aria-expanded={indexInfoOpen}
                aria-label="Пояснение индекса просмотра"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-400 hover:text-[#45d1c6] hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#45d1c6]"
              >
                <Info className="w-3.5 h-3.5 text-[#45d1c6]" aria-hidden="true" />
              </button>

              <div
                role="region"
                aria-label="Пояснение индекса просмотра"
                className={`absolute left-0 top-full mt-2 w-72 p-3.5 rounded-xl bg-[#0b0e17] border border-lineStrong shadow-2xl z-30 text-xs leading-relaxed text-slate-300 transition-all duration-150 ease-out origin-top-left ${
                  indexInfoOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 -translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto'
                }`}
              >
                <div className="font-semibold text-white mb-1.5 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#45d1c6] shrink-0" aria-hidden="true" />
                  <span>Что такое Индекс просмотра</span>
                </div>
                <p className="text-slate-300">
                  Показывает средний темп просмотров в день. Значение{' '}
                  <span className="tabular-nums text-white font-semibold">1.00</span> соответствует
                  ровно 1 фильму в день с начала периода.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                {indexYearLabel}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-extrabold text-[#f06292] tabular-nums">
                  {kpis.yearIndex.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">
                  (
                  {kpis.yearProjection !== null
                    ? `прогноз ~${kpis.yearProjection}`
                    : `итог ${kpis.yearTotal}`}
                  )
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">
                {yearIndexPace ? `≈ ${yearIndexPace}` : 'нет просмотров'}
              </p>
            </div>

            <div className="h-12 w-px bg-line hidden sm:block" aria-hidden="true" />

            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                Индекс за месяц
              </span>
              <div className="flex items-baseline gap-2.5 mt-0.5">
                <span className="text-3xl font-extrabold text-[#45d1c6] tabular-nums">
                  {kpis.monthIndex.toFixed(2)}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums border ${
                    indexDelta >= 0
                      ? 'bg-[#45d1c6]/10 text-[#45d1c6] border-[#45d1c6]/30'
                      : 'bg-[#d6b85a]/10 text-[#d6b85a] border-[#d6b85a]/30'
                  }`}
                >
                  {indexDeltaStr} к году
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">
                {monthIndexPace ? `≈ ${monthIndexPace}` : 'нет просмотров'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
