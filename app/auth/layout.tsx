import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "../components/taskly/shell/ThemeToggle";

export const metadata: Metadata = { title: "Your account | Taskly", description: "Access your Taskly workspace." };

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="taskly-ui taskly-auth">
      <a className="taskly-skip-link" href="#taskly-auth-main">Skip to main content</a>
      <header className="taskly-entry-header">
        <Link className="taskly-wordmark" href="/">Taskly</Link>
        <ThemeToggle />
      </header>
      <main className="taskly-entry-main" id="taskly-auth-main" tabIndex={-1}>{children}</main>
      <footer className="taskly-entry-footer">
        <span>Client work, in order.</span>
        <Link href="/">Back to Taskly</Link>
      </footer>
    </div>
  );
}
