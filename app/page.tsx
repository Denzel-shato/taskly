import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  FolderKanban,
  MessageSquareText,
  Users,
} from "lucide-react";
import { ThemeToggle } from "./components/taskly/shell/ThemeToggle";
import { TasklyLogo } from "./components/taskly/brand/TasklyLogo";

const agencyHighlights = [
  "Keep client details and account history together.",
  "See project status, progress and deadlines at a glance.",
  "Prepare PDF invoices and follow payment status.",
  "Keep conversations and shared files close to the work.",
];

const clientHighlights = [
  "See the projects your agency has shared with you.",
  "Follow progress, priorities and upcoming deadlines.",
  "Message your agency in the same workspace.",
];

const capabilities = [
  {
    number: "01",
    icon: Users,
    title: "Client relationships",
    text: "Keep the people, contact details and account history behind each engagement together.",
  },
  {
    number: "02",
    icon: FolderKanban,
    title: "Project delivery",
    text: "Make status, priority, progress and due dates easy to understand for everyone involved.",
  },
  {
    number: "03",
    icon: FileText,
    title: "Invoicing",
    text: "Create clear PDF invoices, keep line items accurate and follow what has been paid or is still due.",
  },
  {
    number: "04",
    icon: MessageSquareText,
    title: "Conversations",
    text: "Keep messages and shared attachments connected to the client relationship, not scattered across tools.",
  },
];

export default function Home() {
  return (
    <div className="taskly-ui taskly-public">
      <a className="taskly-skip-link" href="#main-content">Skip to main content</a>
      <header className="taskly-public-header">
        <Link href="/" className="taskly-wordmark">
          <TasklyLogo size={27} />
          <span>Taskly</span>
        </Link>

        <nav aria-label="Main navigation">
          <a href="#product">Product</a>
          <a href="#agency">For agencies</a>
          <a href="#clients">For clients</a>
          <a href="#access">Beta access</a>
        </nav>

        <div className="taskly-public-header-actions">
          <Link href="/auth/login" className="taskly-public-link">Sign in</Link>
          <ThemeToggle />
          <Link href="/auth/signup" className="taskly-button taskly-button--primary taskly-public-header-cta">
            Get started <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main-content" className="taskly-public-content" tabIndex={-1}>
        <section className="taskly-public-hero" aria-labelledby="hero-title">
          <div className="taskly-public-hero-copy">
            <p className="taskly-eyebrow">A shared workspace for client work</p>
            <h1 id="hero-title">Good work deserves<br /><em>a clearer workspace.</em></h1>
            <p className="taskly-public-hero-description">
              Taskly brings client relationships, projects, invoices and conversations into one considered workspace — with a dedicated view for the people you work with.
            </p>
            <div className="taskly-public-hero-actions">
              <Link href="#agency" className="taskly-button taskly-button--primary">
                Explore the workspace <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/auth/signup" className="taskly-public-secondary-link">
                Create an account <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <p className="taskly-public-hero-note">For independent teams, studios and the clients they serve.</p>
          </div>

          <div className="taskly-public-hero-visual">
            <div className="taskly-public-image-meta">
              <span>01 / AGENCY WORKSPACE</span>
              <span>Dashboard · Sample records</span>
            </div>
            <div className="taskly-public-screen-frame taskly-public-screen-frame--hero">
              <div className="taskly-public-window-bar" aria-hidden="true">
                <span className="taskly-public-window-dots"><i /><i /><i /></span>
                <span>Taskly / Agency workspace</span>
                <span className="taskly-public-window-status">LIVE PRODUCT VIEW</span>
              </div>
              <Image
                src="/images/taskly-agency-workspace.webp"
                alt="Agency workspace dashboard showing client relationships, project activity, invoice activity and recent conversations."
                width={720}
                height={450}
                priority
                sizes="(max-width: 900px) 100vw, 54vw"
              />
            </div>
            <div className="taskly-public-hero-annotation">
              <span className="taskly-public-annotation-number">01</span>
              <p>Everything behind a client relationship, in one place.</p>
            </div>
          </div>
        </section>

        <section id="product" className="taskly-public-intro" aria-labelledby="product-title">
          <div className="taskly-public-section-kicker">
            <p className="taskly-eyebrow">THE PRODUCT</p>
            <span>One relationship. A clearer view of the work.</span>
          </div>
          <div className="taskly-public-intro-grid">
            <h2 id="product-title">The details stay connected. The work keeps moving.</h2>
            <p>
              Client work rarely lives in one place. The relationship, delivery, billing and everyday conversations all matter. Taskly gives them a shared home, without making the workspace feel complicated.
            </p>
          </div>
        </section>

        <section id="agency" className="taskly-public-showcase taskly-public-showcase--agency" aria-labelledby="agency-title">
          <div className="taskly-public-showcase-copy">
            <p className="taskly-eyebrow">02 / FOR AGENCIES</p>
            <h2 id="agency-title">Run the relationship.<br /><em>Not after it.</em></h2>
            <p>
              See the health of your client work from one place. Move between client records, projects and invoices with the context you need already close by.
            </p>
            <ul className="taskly-public-check-list">
              {agencyHighlights.map((item) => (
                <li key={item}><Check size={15} aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
            <Link href="/auth/signup" className="taskly-public-text-link">
              Explore the agency workspace <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="taskly-public-showcase-visual">
            <div className="taskly-public-image-meta">
              <span>AGENCY OVERVIEW</span>
              <span>Field &amp; Margin Studio · Demo data</span>
            </div>
            <div className="taskly-public-screen-frame">
              <Image
                src="/images/taskly-agency-workspace.webp"
                alt="Taskly agency dashboard with client totals, active projects, monthly revenue and recent workspace activity."
                width={720}
                height={450}
                loading="lazy"
                sizes="(max-width: 900px) 100vw, 60vw"
              />
            </div>
            <p className="taskly-public-caption">A real screen from the redesigned agency workspace, shown with fictional records.</p>
          </div>
        </section>

        <section className="taskly-public-capabilities" aria-labelledby="capabilities-title">
          <div className="taskly-public-capabilities-heading">
            <p className="taskly-eyebrow">THE EVERYDAY WORK</p>
            <h2 id="capabilities-title">The moving parts,<br /><em>working together.</em></h2>
          </div>
          <div className="taskly-public-capability-list">
            {capabilities.map(({ number, icon: Icon, title, text }) => (
              <article className="taskly-public-capability" key={number}>
                <span className="taskly-public-capability-number">{number}</span>
                <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="clients" className="taskly-public-showcase taskly-public-showcase--client" aria-labelledby="client-title">
          <div className="taskly-public-showcase-visual">
            <div className="taskly-public-image-meta">
              <span>03 / CLIENT WORKSPACE</span>
              <span>Projects · Sample records</span>
            </div>
            <div className="taskly-public-screen-frame">
              <Image
                src="/images/taskly-client-workspace.webp"
                alt="Client workspace dashboard showing shared projects, recent activity, project deadlines, conversations and agency contact details."
                width={720}
                height={450}
                loading="lazy"
                sizes="(max-width: 900px) 100vw, 60vw"
              />
            </div>
            <p className="taskly-public-caption">A client view that is connected to the same work, without exposing the agency&apos;s entire workspace.</p>
          </div>
          <div className="taskly-public-showcase-copy">
            <p className="taskly-eyebrow">03 / FOR CLIENTS</p>
            <h2 id="client-title">A better experience<br /><em>on both sides.</em></h2>
            <p>
              Give clients a calm, useful place to follow the work. They can see the projects shared with them, keep up with progress and speak with your team without needing to ask where things stand.
            </p>
            <ul className="taskly-public-check-list">
              {clientHighlights.map((item) => (
                <li key={item}><Check size={15} aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="access" className="taskly-public-access" aria-labelledby="access-title">
          <div>
            <p className="taskly-eyebrow">PUBLIC BETA</p>
            <h2 id="access-title">Make room for<br /><em>better client work.</em></h2>
            <p>
              Taskly is currently available in public beta, with no subscription charge during this period. Create an account and explore a more connected way to manage the work.
            </p>
          </div>
          <div className="taskly-public-access-action">
            <Link href="/auth/signup" className="taskly-button taskly-button--secondary">
              Create your account <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <span>No subscription charge during the beta.</span>
          </div>
        </section>
      </main>

      <footer className="taskly-public-footer">
        <Link href="/" className="taskly-wordmark">
          <TasklyLogo size={27} />
          <span>Taskly</span>
        </Link>
        <span>Client work, in good order.</span>
        <div>
          <Link href="/auth/login" className="taskly-public-link">Sign in</Link>
          <Link href="/auth/signup" className="taskly-public-link">Create an account</Link>
        </div>
      </footer>
    </div>
  );
}
