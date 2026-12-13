import { describe, expect, it } from "vitest";
import {
  currencyDigits,
  formatMoney,
  fromMinor,
  lineTotal,
  toMinor,
  total,
} from "@/app/dashboard/clients/[clientsUid]/lib/money";
import { formatCurrency } from "@/app/dashboard/clients/[clientsUid]/lib/format";
import { calculateInvoiceTotal } from "@/app/dashboard/clients/[clientsUid]/lib/invoice-helpers";

describe("money: minor units", () => {
  it("converts decimals exactly", () => {
    expect(toMinor(98.5)).toBe(9850);
    expect(toMinor(145.5)).toBe(14550);
    expect(toMinor(0.1)).toBe(10);
    expect(toMinor(1.005)).toBe(101); // naive 1.005 * 100 gives 100.49999999999999
    expect(fromMinor(243050)).toBe(2430.5);
  });

  it("respects currency digits", () => {
    expect(currencyDigits("USD")).toBe(2);
    expect(currencyDigits("JPY")).toBe(0);
    expect(toMinor(1500, "JPY")).toBe(1500);
  });

  it("rejects non-finite input instead of printing NaN", () => {
    expect(() => toMinor(Number.NaN)).toThrow(RangeError);
    expect(() => lineTotal(Number.POSITIVE_INFINITY, 1)).toThrow(RangeError);
  });
});

describe("money: totals", () => {
  it("matches the INV-1004 plate exactly", () => {
    const lines = [
      { quantity: 1, unitPrice: 1600 },
      { quantity: 3, unitPrice: 145.5 },
      { quantity: 4, unitPrice: 98.5 },
    ];
    expect(lineTotal(3, 145.5)).toBe(436.5);
    expect(lineTotal(4, 98.5)).toBe(394);
    expect(total(lines)).toBe(2430.5);
    expect(calculateInvoiceTotal(lines)).toBe(2430.5);
  });

  it("does not accumulate float error", () => {
    // 0.1 * 3 === 0.30000000000000004 in plain JavaScript
    expect(0.1 * 3).not.toBe(0.3);
    expect(total([{ quantity: 3, unitPrice: 0.1 }])).toBe(0.3);
    const tenths = Array.from({ length: 10 }, () => ({ quantity: 1, unitPrice: 0.1 }));
    expect(total(tenths)).toBe(1);
  });

  it("handles fractional quantities (hours)", () => {
    expect(lineTotal(1.5, 98.5)).toBe(147.75);
    expect(lineTotal(0.25, 98.5)).toBe(24.63); // 24.625 rounds half up
  });

  it("total equals the sum of the printed (rounded) lines", () => {
    const lines = [
      { quantity: 3, unitPrice: 0.335 },
      { quantity: 7, unitPrice: 0.335 },
    ];
    const printed = lines.map((l) => lineTotal(l.quantity, l.unitPrice));
    const sumOfPrinted = Math.round(printed.reduce((a, b) => a + b, 0) * 100) / 100;
    expect(total(lines)).toBe(sumOfPrinted);
  });
});

describe("money: display", () => {
  it("never drops cents (regression: $2,430.50 printed as $2,431)", () => {
    expect(formatMoney(2430.5)).toBe("$2,430.50");
    expect(formatCurrency(2430.5)).toBe("$2,430.50");
    expect(formatCurrency(98.5)).toBe("$98.50");
    expect(formatCurrency(1600)).toBe("$1,600.00");
    expect(formatCurrency(0.05)).toBe("$0.05");
  });

  it("uses zero decimals only where the currency has none", () => {
    expect(formatCurrency(1500, "JPY")).toBe("¥1,500");
  });
});
