import { useEffect, useMemo, useState } from "react";
import plan from "./plan30.json";

const KEY = "french30-v1";
const parse = (s) => (s ? s.split("|").map((x) => x.split("=")) : []);
const rng = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const shuffle = (arr, seed) => {
  const r = rng(seed), a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const speak = (t) => {
  try {
    const u = new SpeechSynthesisUtterance(t.replace("...", " "));
    u.lang = "fr-FR"; u.rate = 0.85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
};
const yt = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const STEPS = [["video", "Vidéo (20 د)"], ["vocab", "10 mots (10 د)"], ["quiz", "Quiz auto-corrigé (5 د)"], ["fill", "Complète la phrase (3 د)"], ["write", "Écriture (7 د)"]];

function Choice({ options, answer, seed, onPick, picked }) {
  const opts = useMemo(() => shuffle(options, seed), [options, seed]);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opts.map((o) => {
        const show = picked != null;
        const cls = !show ? "bg-white hover:bg-[#E8EDF8]" : o === answer ? "bg-[#2A9D5C] text-white" : o === picked ? "bg-[#E63946] text-white" : "bg-white opacity-60";
        return (
          <button key={o} disabled={show} onClick={() => onPick(o)} dir="auto" className={`rounded-lg px-3 py-2 text-start shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D] ${cls}`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

export default function French30() {
  const [st, setSt] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || { done: {}, notes: {} }; } catch { return { done: {}, notes: {} }; } });
  const [dayNo, setDayNo] = useState(() => (plan.days.find((d) => STEPS.some(([k]) => !st.done[`${d.d}-${k}`])) || plan.days[0]).d);
  const [flip, setFlip] = useState({});
  const [ans, setAns] = useState({});
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }, [st]);
  useEffect(() => { setFlip({}); setAns({}); }, [dayNo]);

  const day = plan.days.find((d) => d.d === dayNo);
  const isDone = (d) => STEPS.every(([k]) => st.done[`${d.d}-${k}`]);
  const doneCount = plan.days.filter(isDone).length;
  const words = parse(day.w);
  const pool = useMemo(() => plan.days.filter((d) => d.d <= dayNo).flatMap((d) => parse(d.w)), [dayNo]);
  const quizWords = day.rev ? shuffle(pool, day.d).slice(0, 10) : words;
  const allAr = useMemo(() => [...new Set(plan.days.flatMap((d) => parse(d.w)).map((w) => w[1]))], []);
  const questions = quizWords.map(([fr, ar], i) => ({ fr, ar, opts: [ar, ...shuffle(allAr.filter((x) => x !== ar), day.d * 10 + i).slice(0, 3)] }));
  const score = questions.filter((q) => ans[q.fr] === q.ar).length;
  const fill = day.f;
  const tog = (k) => setSt((s) => ({ ...s, done: { ...s.done, [`${day.d}-${k}`]: !s.done[`${day.d}-${k}`] } }));
  const Done = ({ k }) => (
    <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-5 w-5 accent-[#2A9D5C]" checked={!!st.done[`${day.d}-${k}`]} onChange={() => tog(k)} /> تم ✓
    </label>
  );
  const note = st.notes[day.d] || "";
  const card = "rounded-xl bg-white p-4 shadow-sm";

  return (
    <div className="min-h-screen bg-[#F2F5FB] text-[#14213D]" style={{ fontFamily: "Georgia, serif" }}>
      <header className="bg-[#14213D] px-5 py-7 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl font-bold sm:text-3xl">{plan.meta.title}</h1>
          <p className="mt-1 text-[#B9C4E0]" dir="auto">{doneCount} / 30 يوماً مكتملاً · {plan.meta.minutes} دقيقة يومياً</p>
          <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={doneCount} aria-valuemax={30}>
            <div className="h-full bg-[#E63946] transition-all" style={{ width: `${(doneCount / 30) * 100}%` }} />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-5 px-4 py-5 md:grid-cols-[230px_1fr]">
        <aside className="space-y-4">
          <div className="grid grid-cols-6 gap-1 md:grid-cols-5">
            {plan.days.map((d) => (
              <button key={d.d} onClick={() => setDayNo(d.d)} aria-label={`Jour ${d.d}`} aria-current={d.d === dayNo}
                className={`aspect-square rounded text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946] ${d.d === dayNo ? "bg-[#14213D] text-white" : isDone(d) ? "bg-[#2A9D5C] text-white" : d.rev ? "bg-[#FFE3E6]" : "bg-white hover:bg-[#E8EDF8]"}`}>
                {d.d}
              </button>
            ))}
          </div>
          <div className={`${card} text-sm`}>
            <h2 className="mb-2 font-bold">Ressources</h2>
            <ul className="space-y-1">
              {plan.meta.resources.map(([n, u]) => (
                <li key={u}><a href={u} target="_blank" rel="noreferrer" className="text-[#2347A8] underline">{n}</a></li>
              ))}
            </ul>
          </div>
        </aside>

        <article className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold">Jour {day.d} : {day.t}</h2>
            <p className="mt-1 rounded bg-[#E8EDF8] px-3 py-2" dir="auto">{day.g}</p>
          </div>

          <section className={card}>
            <h3 className="font-bold">1. {STEPS[0][1]}</h3>
            <p className="my-2 text-sm" dir="auto">{day.v[0]}. شاهد أول فيديو مناسب، مرتين (الأولى للفهم، الثانية مع تدوين 5 كلمات).</p>
            <a href={yt(day.v[1])} target="_blank" rel="noreferrer" className="inline-block rounded bg-[#E63946] px-4 py-2 font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D]">Ouvrir sur YouTube</a>
            <Done k="video" />
          </section>

          <section className={card}>
            <h3 className="font-bold">2. {STEPS[1][1]}</h3>
            {words.length ? (
              <>
                <p className="mb-2 text-sm" dir="auto">اضغط لترى الترجمة، واضغط 🔊 للنطق. انطق كل كلمة بصوت عالٍ 3 مرات.</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {words.map(([fr, ar]) => (
                    <div key={fr} className="flex flex-col gap-1">
                      <button onClick={() => setFlip((f) => ({ ...f, [fr]: !f[fr] }))} dir="auto" className={`min-h-[64px] rounded-lg p-2 text-center font-semibold shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D] ${flip[fr] ? "bg-[#14213D] text-white" : "bg-[#F2F5FB]"}`}>{flip[fr] ? ar : fr}</button>
                      <button onClick={() => speak(fr)} aria-label={`Écouter ${fr}`} className="rounded bg-[#E8EDF8] text-sm">🔊</button>
                    </div>
                  ))}
                </div>
              </>
            ) : <p className="text-sm" dir="auto">يوم مراجعة: لا كلمات جديدة. الـ Quiz أدناه يسألك عن كلمات الأيام السابقة.</p>}
            <Done k="vocab" />
          </section>

          <section className={card}>
            <h3 className="font-bold">3. {STEPS[2][1]}</h3>
            <div className="mt-2 space-y-4">
              {questions.map((q, i) => (
                <div key={q.fr}>
                  <p className="mb-1 font-semibold">{i + 1}. « {q.fr} » <button onClick={() => speak(q.fr)} aria-label="Écouter">🔊</button></p>
                  <Choice options={q.opts} answer={q.ar} seed={day.d * 100 + i} picked={ans[q.fr]} onPick={(o) => setAns((a) => ({ ...a, [q.fr]: o }))} />
                </div>
              ))}
            </div>
            <p className="mt-3 font-bold" dir="auto">النتيجة: {score} / {questions.length} {Object.keys(ans).length === questions.length && (score >= 8 ? "🎉 ممتاز" : "أعد المراجعة وحاول غداً مرة أخرى")}</p>
            <Done k="quiz" />
          </section>

          <section className={card}>
            <h3 className="font-bold">4. {STEPS[3][1]}</h3>
            <p className="my-2 text-lg">{fill[0]}</p>
            <Choice options={[fill[1], fill[2], fill[3]]} answer={fill[1]} seed={day.d} picked={ans.fill} onPick={(o) => setAns((a) => ({ ...a, fill: o }))} />
            <Done k="fill" />
          </section>

          <section className={card}>
            <h3 className="font-bold">5. {STEPS[4][1]}</h3>
            <p className="mb-2 text-sm" dir="auto">اكتب 3 جمل بالفرنسية مستعملاً 3 كلمات على الأقل من كلمات اليوم، عن عملك أو دراستك. ثم انسخها وأرسلها لـ Claude للتصحيح.</p>
            <textarea value={note} onChange={(e) => setSt((s) => ({ ...s, notes: { ...s.notes, [day.d]: e.target.value } }))} rows={4} className="w-full rounded border border-[#C9D1E6] p-3 focus:outline-none focus:ring-2 focus:ring-[#14213D]" placeholder="Aujourd'hui, j'ai ..." />
            <button onClick={() => navigator.clipboard?.writeText(`Jour ${day.d} — corrige mes phrases et explique mes erreurs :\n${note}`)} className="mt-2 rounded bg-[#14213D] px-4 py-2 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]">Copier pour correction</button>
            <Done k="write" />
          </section>

          <div className="flex justify-between">
            <button disabled={dayNo === 1} onClick={() => setDayNo(dayNo - 1)} className="rounded bg-white px-4 py-2 disabled:opacity-40">← Précédent</button>
            <button disabled={dayNo === 30} onClick={() => setDayNo(dayNo + 1)} className="rounded bg-white px-4 py-2 disabled:opacity-40">Suivant →</button>
          </div>
        </article>
      </main>
    </div>
  );
}
