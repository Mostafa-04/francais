import { useEffect, useMemo, useState } from "react";
import plan from "../plan.json";

const STORE = "french-phase1-v1";
const TYPE_LABEL = { learn: "Apprentissage", review: "Révision", input: "Input libre", rest: "Repos" };

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || { done: {}, notes: {} };
  } catch {
    return { done: {}, notes: {} };
  }
};

export default function FrenchPlan() {
  const [state, setState] = useState(load);
  const allDays = useMemo(() => plan.weeks.flatMap((w) => w.days.map((d) => ({ ...d, week: w.id }))), []);
  const firstOpen = allDays.find((d) => d.type !== "rest" && !state.done[`${d.day}-all`]) || allDays[0];
  const [dayNo, setDayNo] = useState(firstOpen.day);
  const [flipped, setFlipped] = useState({});

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch {}
  }, [state]);

  const day = allDays.find((d) => d.day === dayNo);
  const week = plan.weeks.find((w) => w.id === day.week);
  const taskKey = (i) => `${day.day}-${i}`;
  const dayDone = (d) => d.tasks.every((_, i) => state.done[`${d.day}-${i}`]);
  const studyDays = allDays.filter((d) => d.type !== "rest");
  const finished = studyDays.filter(dayDone).length;
  const pct = Math.round((finished / studyDays.length) * 100);

  const toggle = (i) => setState((s) => ({ ...s, done: { ...s.done, [taskKey(i)]: !s.done[taskKey(i)] } }));
  const setNote = (v) => setState((s) => ({ ...s, notes: { ...s.notes, [day.day]: v } }));
  const copyNote = () => navigator.clipboard?.writeText(`Correction s'il vous plaît :\n${state.notes[day.day] || ""}`);

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-[#14213D]" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <header className="bg-[#14213D] px-6 py-8 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">{plan.meta.title}</h1>
          <p className="mt-1 text-[#B9C4E0]" dir="auto">
            {plan.meta.dailyMinutes} دقيقة يومياً · {finished} من {studyDays.length} يوماً مكتملاً
          </p>
          <div className="mt-4 h-2 max-w-md overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-[#E63946] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 md:grid-cols-[260px_1fr]">
        <nav aria-label="Plan" className="space-y-4">
          {plan.weeks.map((w) => (
            <section key={w.id}>
              <h2 className="mb-1 text-sm font-bold">Semaine {w.id} · {w.title}</h2>
              <div className="grid grid-cols-7 gap-1">
                {w.days.map((d) => {
                  const active = d.day === dayNo;
                  const done = d.type !== "rest" && dayDone(d);
                  return (
                    <button
                      key={d.day}
                      onClick={() => setDayNo(d.day)}
                      aria-label={`Jour ${d.day}`}
                      aria-current={active}
                      className={`aspect-square rounded text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] ${
                        active ? "bg-[#14213D] text-white" : done ? "bg-[#2A9D5C] text-white" : d.type === "rest" ? "bg-[#E3E8F4] text-[#6B7690]" : "bg-white hover:bg-[#E3E8F4]"
                      }`}
                    >
                      {d.day}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
          <ul className="space-y-1 rounded bg-white p-3 text-sm" dir="rtl">
            {plan.meta.rules.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        </nav>

        <article className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold">
              Jour {day.day} : {day.title}
            </h2>
            <p className="text-sm text-[#4B5878]">{TYPE_LABEL[day.type]} · Semaine {week.id}</p>
            <p className="mt-1" dir="auto">{week.goal}</p>
          </div>

          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h3 className="mb-2 font-bold">Programme du jour</h3>
            <ul className="space-y-2">
              {day.tasks.map((t, i) => (
                <li key={i}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" className="mt-1 h-5 w-5 accent-[#2A9D5C]" checked={!!state.done[taskKey(i)]} onChange={() => toggle(i)} />
                    <span dir="auto" className={state.done[taskKey(i)] ? "text-[#8993AB] line-through" : ""}>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          {day.grammar && (
            <section className="rounded-lg border-l-4 border-[#E63946] bg-white p-4">
              <h3 className="mb-1 font-bold">Grammaire</h3>
              <p dir="auto">{day.grammar}</p>
            </section>
          )}

          {day.vocab && (
            <section>
              <h3 className="mb-2 font-bold">Vocabulaire (اضغط على البطاقة)</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {day.vocab.map(([fr, ar]) => {
                  const k = `${day.day}-${fr}`;
                  const open = flipped[k];
                  return (
                    <button
                      key={fr}
                      onClick={() => setFlipped((f) => ({ ...f, [k]: !f[k] }))}
                      className={`min-h-[72px] rounded-lg p-3 text-center font-semibold shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] ${open ? "bg-[#14213D] text-white" : "bg-white"}`}
                      dir="auto"
                    >
                      {open ? ar : fr}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {day.output && (
            <section className="rounded-lg bg-white p-4 shadow-sm">
              <h3 className="font-bold">Production écrite</h3>
              <p className="mb-2 text-sm" dir="auto">{day.output.prompt}</p>
              <textarea
                value={state.notes[day.day] || ""}
                onChange={(e) => setNote(e.target.value)}
                placeholder={day.output.starter}
                rows={5}
                className="w-full rounded border border-[#C9D1E6] p-3 focus:outline-none focus:ring-2 focus:ring-[#14213D]"
              />
              <button onClick={copyNote} className="mt-2 rounded bg-[#14213D] px-4 py-2 text-white hover:bg-[#22345F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]">
                Copier pour correction
              </button>
            </section>
          )}

          {day.day === allDays[0].day && (
            <p className="text-sm text-[#4B5878]" dir="auto">قنوات مقترحة: {plan.meta.channels.join(" · ")}</p>
          )}

          <div className="flex justify-between">
            <button disabled={dayNo === 1} onClick={() => setDayNo(dayNo - 1)} className="rounded bg-white px-4 py-2 disabled:opacity-40">← Précédent</button>
            <button disabled={dayNo === allDays.length} onClick={() => setDayNo(dayNo + 1)} className="rounded bg-white px-4 py-2 disabled:opacity-40">Suivant →</button>
          </div>
        </article>
      </main>
    </div>
  );
}
