import { connection } from "next/server";
import { Builder } from "@/components/builder/Builder";
import { StartOver } from "@/components/builder/StartOver";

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
      <header className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-4 px-8 pt-6 pb-5">
        <Logo />
        <div>
          <h1 className="m-0 font-display text-[30px] font-bold tracking-tight">My GitHub Bio</h1>
          <p className="m-0 text-[var(--muted)]">Pick things on the right. Your profile builds itself on the left.</p>
        </div>
        <div className="ml-auto flex gap-3">
          <StartOver />
          <a className="btn !h-10 text-sm" href="https://github.com/myselfusman/my-github-bio" target="_blank" rel="noopener noreferrer">Star on GitHub</a>
        </div>
      </header>
      <main>
        <Builder />
      </main>
    </>
  );
}
