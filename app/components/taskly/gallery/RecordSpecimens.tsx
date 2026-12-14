import { MoneyValue } from "../primitives/MoneyValue";
import { StatusTag } from "../primitives/StatusTag";
import { Divider } from "../primitives/Divider";

// Fictional records shared with the design-system gallery. These are interface
// specimens, not captures of the authenticated record screens.
export function ClientAccountSpecimen() {
  return (
          <div className="taskly-surface taskly-ledger">
            <div className="taskly-ledger__header">
              <div>
                <p className="taskly-eyebrow">Account ledger</p>
                <h3>Harbourline Foods</h3>
              </div>
              <StatusTag status="active" />
            </div>
            <div className="taskly-ledger__figures">
              <div>
                <span>Billed</span>
                <strong><MoneyValue amount={10180.5} /></strong>
              </div>
              <div>
                <span>Paid</span>
                <strong><MoneyValue amount={5950} /></strong>
              </div>
              <div>
                <span>Outstanding</span>
                <strong><MoneyValue amount={4230.5} /></strong>
              </div>
            </div>
            <div
              className="taskly-ledger__bar"
              role="img"
              aria-label="Paid: $5,950.00. Sent: $1,800.00. Overdue: $2,430.50."
            >
              <span className="taskly-ledger__segment taskly-ledger__segment--paid" style={{ width: "58.45%" }} />
              <span className="taskly-ledger__segment taskly-ledger__segment--sent" style={{ width: "17.68%" }} />
              <span className="taskly-ledger__segment taskly-ledger__segment--overdue" style={{ width: "23.87%" }} />
            </div>
            <div className="taskly-ledger__legend">
              <span><i className="is-paid" />Paid <MoneyValue amount={5950} /></span>
              <span><i className="is-sent" />Sent <MoneyValue amount={1800} /></span>
              <span><i className="is-overdue" />Overdue <MoneyValue amount={2430.5} /></span>
            </div>
            <Divider />
            <div className="taskly-ledger__alert">
              <StatusTag status="overdue" />
              <span>INV-1004 · Payment was due 9 Dec 2026</span>
              <strong><MoneyValue amount={2430.5} /></strong>
            </div>
          </div>
  );
}

export function InvoiceSpecimen() {
  return (
          <div className="taskly-invoice-preview">
            <div className="taskly-invoice-preview__top">
              <div>
                <p className="taskly-eyebrow">Field & Margin Studio</p>
                <h3 className="taskly-display">Invoice</h3>
              </div>
              <div className="taskly-invoice-preview__number">
                <span>Invoice number</span>
                <strong className="taskly-mono">INV-1004</strong>
              </div>
            </div>
            <div className="taskly-invoice-preview__meta">
              <div><span>Bill to</span><strong>Harbourline Foods</strong></div>
              <div><span>Issued</span><strong>25 Nov 2026</strong></div>
              <div><span>Due</span><strong>9 Dec 2026</strong></div>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Packaging design, second round</span>
              <span>1 × <MoneyValue amount={1600} /></span>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Printed proofs</span>
              <span>3 × <MoneyValue amount={145.5} /></span>
            </div>
            <div className="taskly-invoice-preview__line">
              <span>Art direction, per hour</span>
              <span>4 × <MoneyValue amount={98.5} /></span>
            </div>
            <div className="taskly-invoice-preview__total">
              <span>Total due, USD</span>
              <strong><MoneyValue amount={2430.5} /></strong>
            </div>
          </div>
  );
}
