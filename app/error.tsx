"use client";

import Link from "next/link";
import { Button } from "./components/taskly/primitives/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="taskly-ui taskly-entry-standalone">
      <section className="taskly-entry-panel">
        <p className="taskly-eyebrow">Taskly · Error</p>
        <h1>Something went wrong</h1>
        <p className="taskly-entry-intro">Taskly could not display this page. Try opening it again.</p>
        <Button className="taskly-entry-submit" onClick={reset}>Try again</Button>
        <p className="taskly-entry-alternative"><Link href="/">Return home</Link></p>
      </section>
    </main>
  );
}
