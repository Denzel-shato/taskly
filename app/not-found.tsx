import Link from "next/link";

export default function NotFound() {
  return (
    <main className="taskly-ui taskly-entry-standalone">
      <section className="taskly-entry-panel">
        <p className="taskly-eyebrow">Taskly · 404</p>
        <h1>Page not found</h1>
        <p className="taskly-entry-intro">This address does not lead to a page in Taskly.</p>
        <Link className="taskly-button taskly-button--primary taskly-entry-submit" href="/">Return home</Link>
      </section>
    </main>
  );
}
