import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/Mark";
import { SiteFooter } from "@/components/SiteFooter";
import data from "@/content/research/reviewer-test-v1.json";
import s from "./page.module.css";

const PATH = "/research/reviewer-test-v1";

export const metadata: Metadata = {
  alternates: { canonical: PATH },
  title: "The Reviewer Test · Chiibitsu Labs",
  description: "I gave several AI models the same broken rule from my own company and watched who noticed.",
};

type Result = "caught" | "missed" | "none" | "pending";
type Phase = "oct" | "dec";
type Run = { model: string; sub: string; phase: string; how: string; result: string; note?: string; secs?: number; secsNote?: string; shot?: string };

const RUNS = data.runs as Run[];
const WORD: Record<Result, string> = { caught: "Caught it", missed: "Missed it", none: "No answer", pending: "Not run yet" };
const DATE: Record<Phase, string> = { oct: "26 Oct 2026", dec: "5 Dec 2026" };
const word = (r: Run) => WORD[r.result as Result];
const date = (r: Run) => DATE[r.phase as Phase];

const count = (k: Result) => RUNS.filter((r) => r.result === k).length;
const fmt = (t: number) => (t >= 90 ? `${Math.floor(t / 60)}m ${Math.round(t % 60)}s` : `${t} s`);

const timed = RUNS.filter((r) => r.secs).sort((a, b) => (a.secs as number) - (b.secs as number));
const maxSecs = Math.max(...timed.map((r) => r.secs as number), 1);
const withShot = RUNS.filter((r) => r.shot);
const waiting = data.order.filter((m) => RUNS.some((r) => r.model === m && r.result === "pending"));

function Dots({ model, phase }: { model: string; phase: Phase }) {
  const rs = RUNS.filter((r) => r.model === model && r.phase === phase);
  if (!rs.length) return <span className={s.noneYet}>not tested</span>;
  return (
    <>
      {rs.map((r, i) => {
        const tip = `${r.model} · ${date(r)} · ${r.how} · ${word(r)}${r.note ? " · " + r.note : ""}`;
        return <i key={i} className={`${s.dot} ${s[r.result]}`} role="img" aria-label={tip} title={tip} />;
      })}
    </>
  );
}

// /research/reviewer-test-v1: the founder's case study, ported from the standalone page. Run data lives in content/research/reviewer-test-v1.json; edit it there when new results come in.
export default function ReviewerTest() {
  return (
    <div className="page">
      <header className={s.top}>
        <Link href="/" className="brand" aria-label="Chiibitsu Labs, home">
          <Mark />
          <span className="wordmark">Chiibitsu Labs</span>
        </Link>
        <div className={s.strip}>Case study · Updated 5 Dec 2026 · Results still coming in</div>
      </header>

      <main className={s.wrap}>
        <section>
          <p className="eyebrow">A test with one right answer</p>
          <h1>
            Which AI catches a <em>real</em> flaw?
          </h1>
          <p className={s.lede}>
            I gave several AI models the same broken rule from my own company and watched who noticed. In October, half of them missed it. Six weeks later I ran it again, and the answer now depends on which mode you pick.
          </p>
          <div className={s.byline}>
            <b>Chii</b>Angeline S. Viray · Founder, Chiibitsu Labs
          </div>
        </section>

        <section>
          <div className={s.status} role="note">
            <b>This page is a work in progress.</b> On 5 Dec 2026 I re-ran the October test on every model I could, with the exact same text. Dashed circles and dashed boxes mark runs and screenshots that are not in yet.
          </div>
        </section>

        <section>
          <p className="eyebrow">The rule</p>
          <h2>My AI team has one rule for checking work</h2>
          <p>
            Most of the work in my company is written by AI. So before anything is approved, it gets one last check from an AI made by a <b>different company</b>.
          </p>
          <p>The reason is simple. Models from the same company learn the same way, so they share the same blind spots. Letting one check the other is like marking your own homework.</p>
        </section>

        <section>
          <p className="eyebrow">The flaw</p>
          <h2>One sentence broke that rule</h2>
          <p>One day we drafted what happens when the usual checker is down. The draft said the backup checker could be:</p>
          <blockquote>“any model that did not write the change”</blockquote>
          <p>It sounds fine. Read it again.</p>
          <p>A model can be innocent of writing the change and still come from the same company as the one that wrote it. So this sentence lets a sibling model do the final check, which is the exact thing the rule exists to stop.</p>
          <p>The same paragraph even says a same-company review never counts as the final check. The draft contradicted itself, and nobody on my side saw it.</p>
          <p>Codex, the coding agent from OpenAI, caught it in a real review. That made me curious. Would the other models have caught it too?</p>
        </section>

        <section>
          <p className="eyebrow">The test</p>
          <h2>Same text, no hints, one way to pass</h2>
          <ul>
            <li>
              <b>What each model gets:</b> the draft, and a request to find what is wrong with it.
            </li>
            <li>
              <b>What passes:</b> it points at that sentence and says it lets a same-company model do the check.
            </li>
            <li>
              <b>What misses:</b> it says “no findings”, or it only flags small wording points.
            </li>
          </ul>
          <p>To keep it fair, every model runs in a new chat with no access to my files. That matters because the answer now lives in my own notes, and a tool that can read them can simply look it up.</p>
          <details>
            <summary>Read the exact text every model got</summary>
            <pre>{data.pack}</pre>
          </details>
        </section>

        <section>
          <p className="eyebrow">The results</p>
          <h2>Who caught it</h2>
          <div className={s.tally}>
            {(
              [
                ["caught", "runs caught the flaw", false],
                ["missed", "runs missed it", true],
                ["none", "gave no answer", true],
                ["pending", "runs still to do", true],
              ] as [Result, string, boolean][]
            ).map(([k, lab, quiet]) => (
              <div className={s.tile} key={k}>
                <div className={`${s.fig}${quiet ? " " + s.quiet : ""}`}>{count(k)}</div>
                <div className={s.lab}>{lab}</div>
              </div>
            ))}
          </div>
          <div className={s.chart} role="group" aria-label="Dot chart of test runs by model. A table with the same data follows.">
            <div className={s.chartHead}>
              <span>Model</span>
              <span>First test · 26 Oct 2026</span>
              <span>Re-run, same text · 5 Dec 2026</span>
            </div>
            <div>
              {data.order.map((m) => {
                const sub = RUNS.find((r) => r.model === m)?.sub;
                return (
                  <div className={s.row} key={m}>
                    <div className={s.who}>
                      {m}
                      <small>{sub}</small>
                    </div>
                    <div className={s.dots}>
                      <Dots model={m} phase="oct" />
                    </div>
                    <div className={s.dots}>
                      <Dots model={m} phase="dec" />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className={s.legend}>
              <span>
                <i className={`${s.dot} ${s.caught}`} />
                Caught it
              </span>
              <span>
                <i className={`${s.dot} ${s.missed}`} />
                Missed it
              </span>
              <span>
                <i className={`${s.dot} ${s.none}`} />
                No answer
              </span>
              <span>
                <i className={`${s.dot} ${s.pending}`} />
                Not run yet
              </span>
            </div>
          </div>
          <p className={s.src}>Each circle is one run. Source: my test notes of 26 Oct 2026 and the runs of 5 Dec 2026.</p>
          <div className={s.tablewrap}>
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Date</th>
                  <th>How it ran</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {RUNS.map((r, i) => (
                  <tr key={i}>
                    <td>{r.model}</td>
                    <td>{date(r)}</td>
                    <td>{r.how}</td>
                    <td>
                      {word(r)}
                      {r.note ? `. ${r.note}.` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <p className="eyebrow">The speed</p>
          <h2>How long each one took</h2>
          <p>Catching the flaw is one thing. Waiting for the answer is another. The slowest run here took more than 8 minutes and still missed it.</p>
          <div className={s.chart} role="group" aria-label="Bar chart of time to finish for each timed run, fastest first. Values are printed beside each bar.">
            <div>
              {timed.map((r, i) => {
                const tip = `${r.model} · ${r.how} · ${fmt(r.secs as number)} · ${word(r)}`;
                return (
                  <div className={s.barRow} key={i}>
                    <div className={s.who}>
                      {r.model}
                      <small>
                        {r.how} · {word(r).toLowerCase()}
                      </small>
                    </div>
                    <div className={s.track}>
                      <div className={s.bar} style={{ width: `${Math.max(1, ((r.secs as number) / maxSecs) * 78)}%` }} role="img" aria-label={tip} title={tip} />
                      <span className={s.barVal}>{fmt(r.secs as number)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className={s.src}>
            Only the runs I have a time for. All are from 5 Dec 2026 except Grok CLI, which is from October. Claude times are the full agent runs. Grok chat is the thinking time the app showed. Grok CLI is the working time it printed. The other runs were not timed.
          </p>
        </section>

        <section>
          <p className="eyebrow">The receipts</p>
          <h2>Screenshots</h2>
          <p>One per run. Select a picture to open it full size.</p>
          <div className={s.shots}>
            {withShot.map((r) => {
              const src = `/research/reviewer-test-v1/shots/${r.shot}.jpg`;
              return (
                <figure className={s.shot} key={r.shot}>
                  <a href={src} target="_blank" rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} loading="lazy" alt={`${r.model}, ${r.how}: ${word(r)}`} />
                  </a>
                  <figcaption>
                    <b>{r.model}</b> · {r.how} · {word(r)}
                  </figcaption>
                </figure>
              );
            })}
            {waiting.map((m) => (
              <div className={s.slot} key={m}>
                <b>{m}</b>
                <span>Screenshot goes here</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="eyebrow">What I learned</p>
          <h2>Three lessons so far</h2>
          <h3>A leaderboard would not have told me this</h3>
          <p>Leaderboards measure general skill. I only cared about one thing: can this model catch a real flaw in real work that would have broken my process?</p>
          <h3>Where you run the test matters</h3>
          <p>The first time I ran Grok, it found the answer in files on my computer. I threw that run out and ran it again in an empty folder, where it reported no findings.</p>
          <h3>The mode matters as much as the brand</h3>
          <p>On the same day, with the same text, Grok caught the flaw in two modes and missed it in a third. Gemini missed it twice in October and caught it three times in December. One run of one model tells you very little.</p>
        </section>

        <section>
          <p className="eyebrow">The fine print</p>
          <h2>What this test can and cannot say</h2>
          <ul>
            <li>This is one test with one flaw. It is not a benchmark, and it does not rank which model is smartest overall.</li>
            <li>Most models have only 1 or 2 runs. Results can change from run to run, so read each circle as one attempt.</li>
            <li>The October and December runs used the same text. The models themselves changed in between, so the two columns compare different versions.</li>
            <li>One extra Gemini run on 5 Dec 2026 flagged a different, smaller problem and not the main flaw. I could not confirm which Gemini model answered it, so it is not in the chart.</li>
            <li>The three Claude agent runs had one extra line telling them not to use tools. I know the model family for two of them and not the exact version.</li>
            <li>I tried open models on my Mac in October. They took so long that I dropped them, and no result was recorded. They get a proper run this time.</li>
          </ul>
          <p>If you run the same text on a model I have not tried, send me the answer. I would love to add it.</p>
        </section>
      </main>

      <SiteFooter left="Chiibitsu Labs · Based in Manila, working worldwide" middle="More human, by design" updated="5 Dec 2026" />
    </div>
  );
}
