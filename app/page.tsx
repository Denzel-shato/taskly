import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "./components/taskly/shell/ThemeToggle";
import { MoneyValue } from "./components/taskly/primitives/MoneyValue";
import { ClientAccountSpecimen, InvoiceSpecimen } from "./components/taskly/gallery/RecordSpecimens";

const features = [
  { number: "01", title: "Keep the client record together.", text: "Projects, account details, notes and invoices belong to the same client relationship." },
  { number: "02", title: "Know what is owed.", text: "Create invoices, send them as PDF attachments and track payment status in your workspace." },
  { number: "03", title: "Keep the conversation with the work.", text: "Share project updates, messages and attachments without losing the context of the client relationship." },
];

export default function Home() {
  return (
    <div className="taskly-ui taskly-public">
      <header className="taskly-public-header">
        <Link href="/" className="taskly-wordmark">Taskly</Link>
        <nav aria-label="Website navigation">
          <a href="#product">Product</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className="taskly-public-header-actions">
          <Link href="/auth/login" className="taskly-public-link">Sign in</Link>
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="taskly-public-content">
        <section className="taskly-public-hero" aria-labelledby="hero-title">
          <div>
            <p className="taskly-eyebrow">The client workspace · Public beta</p>
            <h1 id="hero-title">Client work,<br /><em>in order.</em></h1>
          </div>
          <div className="taskly-public-hero-copy">
            <p>Manage client relationships, projects, invoices and conversations in one considered workspace. Give your clients a place to follow the work.</p>
            <Link href="/auth/signup" className="taskly-button taskly-button--primary">Create an account <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
        <section id="product" className="taskly-public-product" aria-labelledby="product-title">
          <div className="taskly-public-section-label">
            <h2 id="product-title">A closer look</h2>
            <span>Interface preview · Fictional records</span>
          </div>
          <div className="taskly-public-plates">
            <ClientAccountSpecimen />
            <InvoiceSpecimen />
          </div>
          <p className="taskly-public-caption">The new visual language, shown with sample client and invoice records. The full record screens are being redesigned.</p>
        </section>
        <section className="taskly-public-section" aria-labelledby="work-title">
          <div className="taskly-public-section-label"><p className="taskly-eyebrow">01 / The work</p></div>
          <h2 id="work-title" className="taskly-public-display">Less searching. More context.</h2>
          <div className="taskly-public-features">
            {features.map(feature => (
              <article key={feature.number} className="taskly-public-feature">
                <span className="taskly-mono">{feature.number}</span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="taskly-public-section" aria-labelledby="people-title">
          <div className="taskly-public-section-label"><p className="taskly-eyebrow">02 / Two perspectives</p></div>
          <h2 id="people-title" className="taskly-public-display">One relationship. Two workspaces.</h2>
          <div className="taskly-public-perspectives">
            <article><h3>For agencies</h3><p>Manage clients, projects and invoices. Share updates and keep track of work as it moves forward.</p></article>
            <article><h3>For clients</h3><p>Follow projects and speak with your agency in a workspace connected to your relationship.</p></article>
          </div>
        </section>
        <section id="pricing" className="taskly-public-section taskly-public-pricing" aria-labelledby="pricing-title">
          <div>
            <p className="taskly-eyebrow">03 / Pricing</p>
            <h2 id="pricing-title" className="taskly-public-display">Free during the beta.</h2>
            <p>Taskly is available without a subscription charge during its current beta. Online payment processing is not part of the current product.</p>
          </div>
          <div className="taskly-beta-invoice">
            <p className="taskly-eyebrow">Access statement</p>
            <h3 className="taskly-display">Taskly Beta</h3>
            <dl>
              {["Client and project management", "Invoicing", "Messaging and file sharing"].map(item => (
                <div key={item}><dt>{item}</dt><dd><MoneyValue amount={0} /></dd></div>
              ))}
            </dl>
            <div className="taskly-beta-total"><span>Total due, USD</span><strong><MoneyValue amount={0} /></strong></div>
          </div>
        </section>
        <section className="taskly-public-section taskly-public-closing">
          <div>
            <p className="taskly-eyebrow">A product in progress</p>
            <h2 className="taskly-public-display">A clearer way to work.</h2>
            <p>Client management, project tracking, invoicing and messaging are available today. The interface is being refined, and subscription billing is not yet available.</p>
          </div>
          <Link href="/auth/signup" className="taskly-button taskly-button--primary">Create an account <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
      </main>
      <footer className="taskly-public-footer">
        <Link href="/" className="taskly-wordmark">Taskly</Link>
        <span>Client work, in order.</span>
        <Link href="/auth/login" className="taskly-public-link">Sign in</Link>
      </footer>
    </div>
  );
}
