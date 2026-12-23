import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
} from 'recharts';
import {
  Clock,
  Target,
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  Coins,
  Flame,
  ChevronDown,
  Printer,
  Lightbulb,
  Timer,
  Gamepad2,
  BookOpen,
  ArrowRight,
  Sparkles,
  PlayCircle,
  FileText,
} from 'lucide-react';
import AvatarCircle from '../components/AvatarCircle';
import { REPORT_DATA, CHAPTER_PROGRESS_LIST } from '../data/mockData';

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'all', label: 'All' },
];

export default function ReportCardScreen({
  student,
  onNavigate,
  showToast,
}) {
  const [period, setPeriod] = useState('week');
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [openSection, setOpenSection] = useState('quizzes'); // 'quizzes' | 'mockTests' | 'games' | null
  const [openChapterId, setOpenChapterId] = useState(null);

  const isEmpty = !student.hasActivity || previewEmpty;
  const stats = REPORT_DATA[period] || REPORT_DATA.week;
  const chapters =
    CHAPTER_PROGRESS_LIST[student.enrolledClass] || CHAPTER_PROGRESS_LIST[3];

  const studyHrs = Math.floor(stats.studyMinutes / 60);
  const studyMinsRem = stats.studyMinutes % 60;
  const studyFormatted =
    studyHrs > 0 ? `${studyHrs}h ${studyMinsRem}m` : `${stats.studyMinutes} m`;

  const pieData = [
    { name: 'Right', value: stats.right, color: '#189656' },
    { name: 'Wrong', value: stats.wrong, color: '#C82838' },
    { name: 'Skipped', value: stats.skipped, color: '#94A3B8' },
  ];

  const classPrepPct = stats.totalChapters
    ? Math.round((stats.chaptersPractised / stats.totalChapters) * 100)
    : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Report Card</h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-soft border border-gold/55 text-gold-ink text-[10.5px] font-extrabold">
              <Sparkles size={11} /> Demo Data
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Parent-friendly learning analytics across quizzes, mock tests, games, and chapters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {student.hasActivity && (
            <button
              type="button"
              onClick={() => setPreviewEmpty((e) => !e)}
              className="px-3.5 py-2 rounded-full bg-surface border border-border-warm text-xs font-bold text-ink-secondary hover:text-maroon cursor-pointer"
            >
              {previewEmpty ? 'Show Sample Analytics' : 'Preview Empty State'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              showToast?.('Opening printable summary view…', 'info');
              setTimeout(() => window.print(), 250);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-maroon text-white text-xs font-bold hover:bg-maroon-hover cursor-pointer"
          >
            <Printer size={14} /> Print / PDF
          </button>
        </div>
      </div>

      {/* Student Summary Header Card */}
      <section className="neon-card p-5 bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarCircle
            avatarId={student.avatarId}
            customPhoto={student.customPhoto}
            size="lg"
            ring="gold"
            alt={student.name}
          />
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-ink leading-tight">
              {student.fullName || student.name}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted font-medium">
              Class {student.enrolledClass} · {stats.caption}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-soft text-gold-ink text-xs font-extrabold">
                <Coins size={13} className="text-[#C88B00]" />
                {student.coins} coins
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF0E6] text-[#C2591C] text-xs font-extrabold">
                <Flame size={13} />
                {student.streakDays}-day streak
              </span>
            </div>
          </div>
        </div>

        {/* Reporting Period Segmented Control (full-width grid on mobile) */}
        <div className="grid grid-cols-4 w-full md:w-auto p-1 sm:p-1.5 rounded-2xl bg-cream border border-border-warm no-print gap-0.5">
          {PERIODS.map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`min-h-[44px] px-2 min-[380px]:px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-maroon text-white shadow-sm'
                    : 'text-ink-secondary hover:text-maroon'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* EMPTY STATE (Brief Requirement §8) */}
      {isEmpty ? (
        <section className="neon-card p-8 sm:p-12 bg-surface text-center flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gold-soft border-4 border-white shadow-md flex items-center justify-center mb-4">
            <BookOpen size={42} className="text-maroon" />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">
            No activity recorded yet
          </h2>
          <p className="text-sm text-ink-secondary max-w-md mt-2 leading-relaxed">
            Once <strong>{student.name}</strong> watches a lesson, plays Neon Runner, or attempts a quiz,
            real-time charts and chapter progress will appear right here.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => onNavigate('test')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-maroon hover:bg-maroon-hover text-white text-sm font-bold cursor-pointer"
            >
              Start a quiz to build your report <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="px-5 py-3 rounded-2xl border border-border-warm bg-white text-sm font-bold text-ink hover:bg-cream cursor-pointer"
            >
              Open Playground
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 6 KPI Summary Cards */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
            {[
              { label: 'Study Time', value: studyFormatted, sub: stats.trendMinutes, Icon: Clock, tint: 'bg-maroon-soft text-maroon' },
              { label: 'Attempted', value: stats.questions, sub: 'questions', Icon: HelpCircle, tint: 'bg-sky-soft text-sky' },
              { label: 'Accuracy', value: `${stats.accuracy}%`, sub: 'overall score', Icon: Target, tint: 'bg-gold-soft text-gold-ink' },
              { label: 'Correct', value: stats.right, sub: `${Math.round((stats.right / stats.questions) * 100)}% of total`, Icon: CheckCircle2, tint: 'bg-emerald-soft text-emerald' },
              { label: 'Wrong', value: stats.wrong, sub: 'review topics', Icon: XCircle, tint: 'bg-rose-soft text-rose-danger' },
              { label: 'Skipped', value: stats.skipped, sub: 'try next time', Icon: MinusCircle, tint: 'bg-cream text-ink-secondary' },
            ].map(({ label, value, sub, Icon, tint }) => (
              <div key={label} className="neon-card p-3 sm:p-4 bg-surface flex flex-col justify-between min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tint}`}>
                    <Icon size={18} />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl sm:text-2xl font-bold text-ink tabular-nums leading-none truncate">
                    {value}
                  </p>
                  <p className="text-xs font-bold text-ink-secondary mt-1.5">{label}</p>
                  <p className="text-[10.5px] text-ink-muted mt-0.5 truncate">{sub}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Class Preparation Progress Bar */}
          <section className="neon-card p-5 bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">Class Preparation</h3>
                <p className="text-xs text-ink-muted">
                  <strong>{stats.chaptersPractised} of {stats.totalChapters}</strong> chapters practised in Class {student.enrolledClass}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-maroon-soft text-maroon font-display font-bold text-sm tabular-nums">
                {classPrepPct}% Ready
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-cream-dark overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-maroon via-[#A4244E] to-gold transition-all duration-500"
                style={{ width: `${classPrepPct}%` }}
              />
            </div>
          </section>

          {/* Recharts Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Activity Chart (Bar + Line) */}
            <section className="lg:col-span-7 neon-card p-5 bg-surface">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">{stats.chartTitle}</h3>
                  <p className="text-xs text-ink-muted">Study minutes (bars) & questions solved (line)</p>
                </div>
                <span className="text-[11px] font-bold text-maroon bg-maroon-soft px-2.5 py-1 rounded-full">
                  {stats.label}
                </span>
              </div>
              <div className="w-full h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={stats.activity} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFE4D6" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#7F6B72', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#EBDCCC' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#7F6B72', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFDFA',
                        border: '1px solid #EBDCCC',
                        borderRadius: '14px',
                        boxShadow: '0 8px 20px rgba(88,22,44,0.12)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    />
                    <Bar dataKey="minutes" name="Minutes studied" fill="#7A1032" radius={[8, 8, 0, 0]} maxBarSize={38} />
                    <Line
                      type="monotone"
                      dataKey="questions"
                      name="Questions"
                      stroke="#F5B400"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#FFD342', stroke: '#7A1032', strokeWidth: 2 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Right Column: Donut + Subject Performance */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-5">
              {/* Accuracy Donut */}
              <section className="neon-card p-5 bg-surface flex flex-col sm:flex-row items-center gap-4">
                <div className="w-36 h-36 shrink-0 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={44}
                        outerRadius={62}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #EBDCCC',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="font-display text-2xl font-bold text-ink tabular-nums leading-none">
                      {stats.accuracy}%
                    </span>
                    <span className="text-[10px] font-bold text-ink-muted">Accuracy</span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2">
                  <h3 className="font-display text-base font-bold text-ink">Question Breakdown</h3>
                  {pieData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-2 text-ink-secondary">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-bold text-ink tabular-nums">{d.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Subject-wise Performance Bar Chart */}
              <section className="neon-card p-5 bg-surface">
                <h3 className="font-display text-base font-bold text-ink mb-2">
                  Subject-wise Accuracy
                </h3>
                <div className="w-full h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.subjects}
                      layout="vertical"
                      margin={{ top: 0, right: 16, left: 6, bottom: 0 }}
                    >
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={98}
                        tick={{ fill: '#58444B', fontSize: 11, fontWeight: 700 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val) => [`${val}%`, 'Accuracy']}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #EBDCCC',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      />
                      <Bar dataKey="accuracy" radius={[0, 8, 8, 0]} barSize={16}>
                        {stats.subjects.map((s) => (
                          <Cell key={s.name} fill={s.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          </div>

          {/* Expandable Quizzes, Mock Tests & Games */}
          <section className="neon-card p-5 bg-surface space-y-3">
            <h3 className="font-display text-lg font-bold text-ink">
              Quizzes, Tests & Games Performance
            </h3>

            {[
              {
                id: 'quizzes',
                title: 'Quizzes',
                Icon: Lightbulb,
                iconBg: 'bg-gold-soft text-gold-ink',
                summary: `${stats.quizzes.questions} questions · ${stats.quizzes.right} right`,
                badge: stats.quizzes.avgAccuracy !== null ? `${stats.quizzes.avgAccuracy}%` : '—',
                rows: stats.quizzes.recent,
              },
              {
                id: 'mockTests',
                title: 'Mock Tests',
                Icon: Timer,
                iconBg: 'bg-maroon-soft text-maroon',
                summary: `${stats.mockTests.questions} questions · ${stats.mockTests.right} right`,
                badge: stats.mockTests.avgAccuracy !== null ? `${stats.mockTests.avgAccuracy}%` : '—',
                rows: stats.mockTests.recent,
              },
              {
                id: 'games',
                title: 'Games',
                Icon: Gamepad2,
                iconBg: 'bg-sky-soft text-sky',
                summary: `${stats.games.questions} questions · +${stats.games.coinsEarned} coins`,
                badge: `${stats.games.count} runs`,
                rows: stats.games.recent,
              },
            ].map(({ id, title, Icon, iconBg, summary, badge, rows }) => {
              const expanded = openSection === id;
              return (
                <div key={id} className="rounded-2xl border border-border-warm bg-cream-soft overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenSection(expanded ? null : id)}
                    className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-cream transition-colors"
                  >
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Icon size={20} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm sm:text-base text-ink">{title}</p>
                      <p className="text-xs text-ink-muted">{summary}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-border-warm text-xs font-extrabold text-maroon tabular-nums">
                      {badge}
                    </span>
                    <ChevronDown
                      size={17}
                      className={`text-ink-muted transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-border-warm/70 bg-white space-y-2">
                      {rows.length === 0 ? (
                        <p className="text-xs text-ink-muted py-2">
                          No attempts in this selected period yet.
                        </p>
                      ) : (
                        rows.map((r) => (
                          <div
                            key={`${r.title}-${r.date}`}
                            className="flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-cream-soft text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-ink truncate">{r.title}</p>
                              <p className="text-ink-muted">{r.date}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-bold text-ink tabular-nums">{r.score}</p>
                              <p className="text-emerald font-bold tabular-nums">{r.accuracy}%</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Chapter-wise Expandable Progress */}
          <section className="neon-card p-5 bg-surface space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-ink">
                Chapter-wise Progress · Class {student.enrolledClass}
              </h3>
              <span className="text-xs font-semibold text-ink-muted">Tap a chapter to inspect</span>
            </div>

            <div className="space-y-2.5">
              {chapters.map((ch) => {
                const pct = Math.round((ch.itemsOpened / ch.totalItems) * 100);
                const expanded = openChapterId === ch.id;
                const statusCls =
                  ch.status === 'Mastered'
                    ? 'bg-emerald-soft text-emerald'
                    : ch.status === 'In Progress'
                      ? 'bg-gold-soft text-gold-ink'
                      : 'bg-cream-dark text-ink-muted';

                return (
                  <div key={ch.id} className="rounded-2xl border border-border-warm bg-cream-soft overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenChapterId(expanded ? null : ch.id)}
                      className="w-full p-4 text-left cursor-pointer hover:bg-cream transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <p className="font-bold text-sm sm:text-base text-ink">{ch.title}</p>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusCls}`}>
                            {ch.status}
                          </span>
                          <ChevronDown
                            size={16}
                            className={`text-ink-muted transition-transform ${expanded ? 'rotate-180' : ''}`}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-white overflow-hidden">
                          <div
                            className={`h-full rounded-full ${ch.status === 'Mastered' ? 'bg-emerald' : 'bg-maroon'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-ink-muted tabular-nums shrink-0">
                          {ch.itemsOpened}/{ch.totalItems} items
                        </span>
                      </div>
                    </button>

                    {expanded && (
                      <div className="px-4 pb-4 pt-3 border-t border-border-warm/70 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2 text-xs font-semibold">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${ch.videoDone ? 'bg-emerald-soft text-emerald' : 'bg-cream text-ink-muted'}`}>
                            <PlayCircle size={13} /> Video {ch.videoDone ? '✓' : '—'}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${ch.comicDone ? 'bg-emerald-soft text-emerald' : 'bg-cream text-ink-muted'}`}>
                            <BookOpen size={13} /> Comic {ch.comicDone ? '✓' : '—'}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${ch.labDone ? 'bg-emerald-soft text-emerald' : 'bg-cream text-ink-muted'}`}>
                            <FileText size={13} /> Lab {ch.labDone ? '✓' : '—'}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-soft text-sky">
                            Quiz: {ch.quizScore}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('course')}
                          className="px-4 py-2 rounded-xl bg-maroon text-white text-xs font-bold hover:bg-maroon-hover cursor-pointer shrink-0"
                        >
                          Practice Chapter
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <p className="text-[11px] text-ink-muted text-center pb-2">
            Note: All metrics, scores, and charts shown above are demonstration mock data for this frontend prototype — not real student records.
          </p>
        </>
      )}
    </div>
  );
}
