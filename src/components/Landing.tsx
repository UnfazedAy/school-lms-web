import Link from "next/link";
import { APP, MarketingShell } from "./MarketingShell";

const STEPS = [
  { t: "We set up your school", d: "We create your school and its first admin, and give you your own web address." },
  { t: "You shape it to fit", d: "Add classes, arms and subjects. Choose how many CAs you use and how the 100 marks are split." },
  { t: "Staff do the daily work", d: "Admit students, enter scores, and run promotions at the end of the session." },
  { t: "Parents and students log in", d: "A parent sees only their children at your school. Students sign in with their admission number." },
];

const NOW = [
  "Your own address and portal for every school",
  "Grading you control: 1 to 3 CAs and an exam, adding up to 100",
  "Admission with the admission number and login created for you",
  "Promotions the system suggests and you can always override",
  "Parent and student sign-in, scoped to your school",
];
const SOON = ["Attendance", "Fee tracking and online payment with Paystack", "Report card PDFs", "CBT tests"];

const SAMPLE = [
  { name: "Ada Nwosu", ca1: 8, ca2: 9, exam: 61 },
  { name: "Chidi Okafor", ca1: 6, ca2: 7, exam: 55 },
  { name: "Fatima Bello", ca1: 9, ca2: 10, exam: 68 },
];

export function Landing() {
  return (
    <MarketingShell>
      <section className="ledger">
        <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand">
              School management for Nigerian schools
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-tight text-ink">
              Scores, fees and results, without the spreadsheets.
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
              {APP} gives each school its own portal for staff, parents and students. You decide how marks are
              split, and the system does the adding up.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/demo" className="rounded-md bg-ink px-5 py-3 font-semibold text-paper">
                Get a demo
              </Link>
              <Link href="/find-school" className="rounded-md border border-line bg-raised px-5 py-3 font-semibold text-ink">
                Log in to your school
              </Link>
            </div>
          </div>

          <div className="card-ruled rounded border border-line bg-raised p-5" aria-hidden="true">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Example gradebook</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 font-medium">Student</th>
                  <th className="py-2 text-right font-medium">CA1</th>
                  <th className="py-2 text-right font-medium">CA2</th>
                  <th className="py-2 text-right font-medium">Exam</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE.map((s) => (
                  <tr key={s.name} className="border-t border-line">
                    <td className="py-2.5">{s.name}</td>
                    <td className="py-2.5 text-right tabular-nums">{s.ca1}</td>
                    <td className="py-2.5 text-right tabular-nums">{s.ca2}</td>
                    <td className="py-2.5 text-right tabular-nums">{s.exam}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{s.ca1 + s.ca2 + s.exam}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">Marks shown are an example. Your school sets its own split.</p>
          </div>
        </div>
      </section>

      <section id="how" className="border-t border-line bg-raised">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="mb-8 font-serif text-2xl font-semibold text-ink">How it works</h2>
          <ol className="grid gap-6 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="font-serif text-3xl font-semibold text-brand">{i + 1}</span>
                <div>
                  <h3 className="font-semibold text-ink">{s.t}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-2">
          <div>
            <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">Ready now</h2>
            <ul className="space-y-2.5">
              {NOW.map((x) => (
                <li key={x} className="flex gap-2.5 leading-relaxed">
                  <span className="text-brand" aria-hidden="true">●</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">Coming soon</h2>
            <ul className="space-y-2.5 text-muted">
              {SOON.map((x) => (
                <li key={x} className="flex gap-2.5 leading-relaxed">
                  <span aria-hidden="true">○</span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-raised">
        <div className="mx-auto max-w-5xl px-4 py-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-ink">See it with your own school&apos;s setup</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">Tell us about your school and we&apos;ll arrange a walkthrough.</p>
          <Link href="/demo" className="mt-6 inline-block rounded-md bg-ink px-6 py-3 font-semibold text-paper">
            Get a demo
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}