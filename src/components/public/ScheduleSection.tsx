import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
} from 'lucide-react';
import type { Project, ScheduleItem } from '../../types';
import { formatDate, formatTime12h } from '../../utils/format';

interface ScheduleSectionProps {
  schedule: ScheduleItem[];
  projects: Project[];
  loading: boolean;
}

export function ScheduleSection({ schedule, projects, loading }: ScheduleSectionProps) {
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar'>('timeline');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    if (schedule.length > 0 && schedule[0].date) {
      const d = new Date(`${schedule[0].date}T00:00:00`);
      if (!Number.isNaN(d.getTime())) {
        setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
      }
    }
  }, [schedule]);

  const projectSlugMap = useMemo(() => {
    const map: Record<string, string> = {};
    projects.forEach((p) => {
      map[p.id] = p.slug;
    });
    return map;
  }, [projects]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    schedule.forEach((s) => s.category && set.add(s.category));
    return ['All', ...Array.from(set)];
  }, [schedule]);

  const uniqueDates = useMemo(() => {
    const set = new Set<string>();
    schedule.forEach((s) => s.date && set.add(s.date));
    return ['All', ...Array.from(set).sort()];
  }, [schedule]);

  const filtered = useMemo(() => {
    return schedule.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      const dateOk = selectedDate === 'All' || item.date === selectedDate;
      return catOk && dateOk;
    });
  }, [schedule, selectedCategory, selectedDate]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, ScheduleItem[]> = {};
    filtered.forEach((item) => {
      const key = item.date || 'TBA';
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ dateStr: string | null; dayNum: number | null; events: ScheduleItem[] }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ dateStr: null, dayNum: null, events: [] });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const events = filtered.filter((e) => e.date === dateStr);
      cells.push({ dateStr, dayNum: day, events });
    }
    return cells;
  }, [calendarMonth, filtered]);

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(calendarMonth);

  return (
    <section
      id="schedule"
      className="bg-gradient-to-b from-[#35101D] to-[#541B2B]/90 py-24 text-[#E9DFC9]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
              Campaign Itinerary
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-[#D8C49A] sm:text-5xl">
              Event Schedule
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[#E9DFC9]/75 sm:text-base">
              Follow every symposium, workshop, competition, and cultural evening across the
              month-long anniversary calendar.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#C6A15B]/35 bg-[#211A1C]/80 p-1">
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-[#C6A15B] text-[#211A1C]'
                  : 'text-[#D8C49A]/85 hover:text-[#E9DFC9]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Timeline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                viewMode === 'calendar'
                  ? 'bg-[#C6A15B] text-[#211A1C]'
                  : 'text-[#D8C49A]/85 hover:text-[#E9DFC9]'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Monthly Calendar
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-4 border-y border-[#C6A15B]/20 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-[#C6A15B] font-semibold text-[#211A1C]'
                    : 'border border-[#C6A15B]/30 bg-[#211A1C]/60 text-[#D8C49A] hover:border-[#C6A15B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {uniqueDates.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="schedule-date-filter" className="text-xs text-[#D8C49A]/80">
                Filter Date:
              </label>
              <select
                id="schedule-date-filter"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-full border border-[#C6A15B]/35 bg-[#211A1C] px-3.5 py-1.5 text-xs text-[#E9DFC9] focus:border-[#C6A15B] focus:outline-none"
              >
                {uniqueDates.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Dates' : formatDate(d)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-10 grid gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-[#211A1C]/70" />
            ))}
          </div>
        ) : filtered.length === 0 && viewMode === 'timeline' ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#C6A15B]/30 bg-[#211A1C]/60 p-12 text-center">
            <p className="font-display text-2xl text-[#D8C49A]">Schedule Coming Soon</p>
            <p className="mt-2 text-sm text-[#E9DFC9]/70">
              No published schedule entries match the selected filter.
            </p>
          </div>
        ) : viewMode === 'timeline' ? (
          <div className="mt-10 space-y-10">
            {groupedByDate.map(([dateKey, items]) => (
              <div key={dateKey} className="grid gap-6 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="sticky top-24 rounded-xl border border-[#C6A15B]/30 bg-[#211A1C]/90 p-4">
                    <p className="font-mono-num text-xs uppercase tracking-[0.2em] text-[#C6A15B]">
                      {dateKey}
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-[#D8C49A]">
                      {formatDate(dateKey)}
                    </p>
                    <p className="mt-1 text-xs text-[#E9DFC9]/70">
                      {items.length} event{items.length === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 md:col-span-9">
                  {items.map((event) => {
                    const slug = event.projectId ? projectSlugMap[event.projectId] : undefined;
                    return (
                      <div
                        key={event.id}
                        className="rounded-2xl border border-[#C6A15B]/25 bg-[#211A1C]/85 p-6 transition hover:border-[#C6A15B]/60"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="rounded-full border border-[#C6A15B]/40 bg-[#35101D] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C6A15B]">
                            {event.category}
                          </span>
                          <span className="font-mono-num inline-flex items-center gap-1.5 text-xs text-[#D8C49A]">
                            <Clock className="h-3.5 w-3.5 text-[#C6A15B]" />
                            {formatTime12h(event.startTime)}
                            {event.endTime ? ` – ${formatTime12h(event.endTime)}` : ''}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-2xl font-semibold text-[#D8C49A]">
                          {event.title}
                        </h3>
                        {event.projectTitle && (
                          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#C6A15B]">
                            Project: {event.projectTitle}
                          </p>
                        )}
                        {event.description && (
                          <p className="mt-2.5 text-sm leading-relaxed text-[#E9DFC9]/80">
                            {event.description}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#C6A15B]/15 pt-4 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[#E9DFC9]/85">
                            <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                            {event.venue}
                          </span>
                          {slug && (
                            <Link
                              to={`/projects/${slug}`}
                              className="font-semibold text-[#C6A15B] underline-offset-4 hover:underline"
                            >
                              View Linked Project →
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#C6A15B]/25 bg-[#211A1C]/90 p-4 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#D8C49A]">
                {monthLabel}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  className="rounded-full border border-[#C6A15B]/35 p-2 text-[#D8C49A] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  className="rounded-full border border-[#C6A15B]/35 p-2 text-[#D8C49A] transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-widest text-[#C6A15B]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-2">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
              {calendarDays.map((cell, idx) => (
                <div
                  key={`${cell.dateStr ?? 'empty'}-${idx}`}
                  className={`min-h-[104px] rounded-xl border p-2.5 ${
                    cell.dayNum
                      ? cell.events.length > 0
                        ? 'border-[#C6A15B]/50 bg-[#35101D]'
                        : 'border-[#C6A15B]/15 bg-[#35101D]/45'
                      : 'hidden border-transparent sm:block'
                  }`}
                >
                  {cell.dayNum && (
                    <>
                      <div className="font-mono-num text-xs font-semibold text-[#D8C49A]">
                        {cell.dayNum}
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {cell.events.map((ev) => (
                          <div
                            key={ev.id}
                            className="rounded-md border border-[#C6A15B]/25 bg-[#211A1C] px-2 py-1 text-left text-[11px] leading-tight text-[#E9DFC9]"
                            title={`${ev.title} (${formatTime12h(ev.startTime)} • ${ev.venue})`}
                          >
                            <p className="truncate font-semibold text-[#C6A15B]">{ev.title}</p>
                            <p className="font-mono-num truncate text-[10px] text-[#D8C49A]/75">
                              {formatTime12h(ev.startTime)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
