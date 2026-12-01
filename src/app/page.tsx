import { connection } from "next/server";
import { Builder } from "@/components/builder/Builder";
import { StartOver } from "@/components/builder/StartOver";
import { TryExample } from "@/components/builder/TryExample";

function Logo() {
  const g = ["#166534", "#4ade80", "#22c55e", "#4ade80", "#bbf7d0", "#166534", "#22c55e", "#166534", "#4ade80"];
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
      <rect x="1" y="1" width="44" height="44" rx="10" fill="#0f172a" />
      {g.map((c, i) => <rect key={i} x={8 + (i % 3) * 11} y={8 + Math.floor(i / 3) * 11} width="8" height="8" rx="2" fill={c} />)}
    </svg>
  );
}

export default async function Home() {
  // Render per request so Next.js can stamp the CSP nonce on its scripts.
  await connection();
  return (
    <>
      <header className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-4 px-4 pt-6 pb-5 sm:px-8">
        <Logo />
        <div>
          <h1 className="m-0 font-display text-[30px] font-bold tracking-tight">My GitHub Bio</h1>
          <p className="m-0 text-[var(--muted)]">Pick things on the right. Your profile builds itself on the left.</p>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:ml-auto sm:flex sm:w-auto sm:gap-3">
          <TryExample />
          <StartOver />
          <a className="btn !h-10 !px-3 text-sm whitespace-nowrap" href="https://github.com/myselfusman/my-github-bio" target="_blank" rel="noopener noreferrer"><span aria-hidden="true" className="sm:hidden">★ Star</span><span className="max-sm:sr-only">Star on GitHub</span></a>
        </div>
      </header>
      <main>
        <Builder />
      </main>
      <footer className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 border-t-2 border-[var(--ink)]/10 px-4 pt-6 sm:px-8 pb-10 text-sm text-[var(--muted)]">
        <p className="m-0">
          Built with{" "}
          <svg className="heart inline-block align-[-3px]" width="16" height="16" viewBox="0 0 24 24" role="img" aria-label="love"><path fill="#e11d48" d="M12 21s-7.5-4.6-10-9.3C.4 8.5 2 4.5 6 4.5c2.3 0 3.7 1.3 6 3.6 2.3-2.3 3.7-3.6 6-3.6 4 0 5.6 4 4 7.2C19.5 16.4 12 21 12 21z" /></svg>{" "}
          and too much chai by{" "}
          <a className="font-semibold text-[var(--ink)] underline-offset-2 hover:underline" href="https://github.com/myselfusman" target="_blank" rel="noopener noreferrer">Usman Siddique</a>, to every README out there.
        </p>
        <nav aria-label="Project links" className="flex flex-wrap gap-4">
          <a href="https://github.com/myselfusman/my-github-bio" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
          <a href="https://github.com/myselfusman/my-github-bio/issues/new" target="_blank" rel="noopener noreferrer">Report a problem</a>
          <span>MIT licensed · not affiliated with GitHub</span>
        </nav>
      </footer>
    </>
  );
}
