// lib/money.ts
//
// Exact money arithmetic for invoices. Amounts are stored as plain
// numbers in major units (e.g. 98.5), so every calculation that feeds a
// total goes through integer minor units (cents) and is rounded once per
// line. This keeps "sum of the printed lines === printed total" true, and
// avoids float artefacts such as 0.1 * 3 = 0.30000000000000004.
//
// Rounding rule: each line total is rounded half away from zero to the
// currency's minor unit (cents for USD, none for JPY).

const DEFAULT_CURRENCY = "USD";

export function currencyDigits(currency: string = DEFAULT_CURRENCY): number {
  return (
    new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

/** Major units -> integer minor units. Uses decimal-string scaling so that
 *  values such as 1.005 round the way a person reading the number expects. */
export function toMinor(amount: number, currency: string = DEFAULT_CURRENCY): number {
  if (!Number.isFinite(amount)) throw new RangeError("Amount must be a finite number");
  const digits = currencyDigits(currency);
  const text = String(amount);
  const scaled = text.includes("e")
    ? amount * 10 ** digits
    : Number(`${text}e${digits}`);
  return Math.sign(scaled) * Math.round(Math.abs(scaled));
}

export function fromMinor(minor: number, currency: string = DEFAULT_CURRENCY): number {
  return minor / 10 ** currencyDigits(currency);
}

/** quantity x unit price, rounded once, in minor units. */
export function lineTotalMinor(
  quantity: number,
  unitPrice: number,
  currency: string = DEFAULT_CURRENCY
): number {
  if (!Number.isFinite(quantity)) throw new RangeError("Quantity must be a finite number");
  const exact = toMinor(unitPrice, currency) * quantity;
  return Math.sign(exact) * Math.round(Math.abs(exact));
}

export function lineTotal(
  quantity: number,
  unitPrice: number,
  currency: string = DEFAULT_CURRENCY
): number {
  return fromMinor(lineTotalMinor(quantity, unitPrice, currency), currency);
}

export function totalMinor(
  lineItems: Array<{ quantity: number; unitPrice: number }>,
  currency: string = DEFAULT_CURRENCY
): number {
  return lineItems.reduce(
    (sum, item) => sum + lineTotalMinor(item.quantity, item.unitPrice, currency),
    0
  );
}

export function total(
  lineItems: Array<{ quantity: number; unitPrice: number }>,
  currency: string = DEFAULT_CURRENCY
): number {
  return fromMinor(totalMinor(lineItems, currency), currency);
}

/** Always shows the currency's full minor unit: $2,430.50, never $2,431. */
export function formatMoney(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
  locale = "en-US"
): string {
  const digits = currencyDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}
