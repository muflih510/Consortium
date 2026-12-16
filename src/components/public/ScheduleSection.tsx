import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
  User,
} from 'lucide-react';
import type { Project, ScheduleItem } from '../../types';
import { cloudinaryOptimize, formatDate, formatTime12h } from '../../utils/format';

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
    <section id="schedule" className="bg-surface py-24 text-light-grey">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-blue">
              Campaign Itinerary
            </span>
            <h2 className="mt-3 font-display text-4xl font-semibold text-light-grey sm:text-5xl">
              Event Schedule
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-soft-grey sm:text-base">
              Follow every symposium, workshop, competition, and cultural evening across the
              month-long anniversary calendar.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-muted-blue/35 bg-card p-1">
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-brick-red text-light-grey'
                  : 'text-soft-grey hover:text-light-grey'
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
                  ? 'bg-brick-red text-light-grey'
                  : 'text-soft-grey hover:text-light-grey'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Monthly Calendar
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col gap-4 border-y border-light-grey/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-muted-blue font-semibold text-[#EAEAEA]'
                    : 'border border-muted-blue/30 bg-card text-soft-grey hover:border-muted-blue hover:text-light-grey'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {uniqueDates.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="schedule-date-filter" className="text-xs text-soft-grey">
                Filter Date:
              </label>
              <select
                id="schedule-date-filter"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-full border border-muted-blue/35 bg-card px-3.5 py-1.5 text-xs text-light-grey focus:border-muted-blue focus:outline-none"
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
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-card" />
            ))}
          </div>
        ) : filtered.length === 0 && viewMode === 'timeline' ? (
          <div className="mt-10 rounded-2xl border border-dashed border-muted-blue/35 bg-card p-12 text-center">
            <p className="font-display text-2xl text-light-grey">Schedule Coming Soon</p>
            <p className="mt-2 text-sm text-soft-grey">
              No published schedule entries match the selected filter.
            </p>
          </div>
        ) : viewMode === 'timeline' ? (
          <div className="mt-10 space-y-10">
            {groupedByDate.map(([dateKey, items]) => (
              <div key={dateKey} className="grid gap-6 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="sticky top-24 rounded-xl border border-muted-blue/30 bg-card p-4">
                    <p className="font-mono-num text-xs uppercase tracking-[0.2em] text-muted-blue">
                      {dateKey}
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-light-grey">
                      {formatDate(dateKey)}
                    </p>
                    <p className="mt-1 text-xs text-soft-grey">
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
                        className="rounded-2xl border border-muted-blue/25 bg-card p-6 transition hover:border-brick-red/60"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="rounded-full border border-brick-red/50 bg-brick-red/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-light-grey">
                            {event.category}
                          </span>
                          <span className="font-mono-num inline-flex items-center gap-1.5 text-xs text-soft-grey">
                            <Clock className="h-3.5 w-3.5 text-muted-blue" />
                            {formatTime12h(event.startTime)}
                            {event.endTime ? ` – ${formatTime12h(event.endTime)}` : ''}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-2xl font-semibold text-light-grey">
                          {event.title}
                        </h3>
                        {event.projectTitle && (
                          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-blue">
                            Project: {event.projectTitle}
                          </p>
                        )}
                        {event.description && (
                          <p className="mt-2.5 text-sm leading-relaxed text-soft-grey">
                            {event.description}
                          </p>
                        )}

                        {event.speakers && event.speakers.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-3">
                            {event.speakers.map((speaker, idx) => (
                              <div
                                key={`${speaker.name}-${idx}`}
                                className="inline-flex items-center gap-3 rounded-xl border border-muted-blue/30 bg-surface px-3.5 py-2"
                              >
                                {speaker.photoUrl ? (
                                  <img
                                    src={cloudinaryOptimize(speaker.photoUrl, 160)}
                                    alt={speaker.name || 'Speaker'}
                                    loading="lazy"
                                    className="h-10 w-10 shrink-0 rounded-full border border-muted-blue/40 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-muted-blue/35 bg-card text-muted-blue">
                                    <User className="h-4 w-4" />
                                  </div>
                                )}
                                <div className="leading-tight">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-blue">
                                    Speaker
                                  </p>
                                  {speaker.name && (
                                    <p className="text-sm font-semibold text-light-grey">
                                      {speaker.name}
                                    </p>
                                  )}
                                  {speaker.role && (
                                    <p className="text-[11px] text-soft-grey">{speaker.role}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-light-grey/10 pt-4 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-soft-grey">
                            <MapPin className="h-3.5 w-3.5 text-brick-red" />
                            {event.venue || 'Venue TBA'}
                          </span>
                          {slug && (
                            <Link
                              to={`/projects/${slug}`}
                              className="font-semibold text-muted-blue underline-offset-4 hover:underline"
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
          <div className="mt-10 rounded-2xl border border-muted-blue/25 bg-card p-4 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-light-grey">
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
                  className="rounded-full border border-muted-blue/35 p-2 text-light-grey transition hover:border-brick-red hover:text-brick-red"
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
                  className="rounded-full border border-muted-blue/35 p-2 text-light-grey transition hover:border-brick-red hover:text-brick-red"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-widest text-muted-blue">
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
                        ? 'border-brick-red/55 bg-surface'
                        : 'border-light-grey/10 bg-canvas/55'
                      : 'hidden border-transparent sm:block'
                  }`}
                >
                  {cell.dayNum && (
                    <>
                      <div className="font-mono-num text-xs font-semibold text-soft-grey">
                        {cell.dayNum}
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {cell.events.map((ev) => {
                          const speakerSummary = ev.speakers
                            ?.map((s) => s.name)
                            .filter(Boolean)
                            .join(', ');
                          return (
                            <div
                              key={ev.id}
                              className="rounded-md border border-muted-blue/30 bg-card px-2 py-1 text-left text-[11px] leading-tight text-light-grey"
                              title={`${ev.title}${speakerSummary ? ` • ${speakerSummary}` : ''} (${formatTime12h(ev.startTime)} • ${ev.venue || 'Venue TBA'})`}
                            >
                              <p className="truncate font-semibold text-muted-blue">{ev.title}</p>
                              {speakerSummary && (
                                <p className="truncate text-[10px] text-light-grey/85">
                                  {speakerSummary}
                                </p>
                              )}
                              <p className="font-mono-num truncate text-[10px] text-soft-grey">
                                {formatTime12h(ev.startTime)}
                              </p>
                            </div>
                          );
                        })}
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
