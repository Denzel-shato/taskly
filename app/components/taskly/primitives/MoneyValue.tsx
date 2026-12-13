export interface MoneyValueProps {
  amount: number;
  currency?: string;
  locale?: string;
  className?: string;
}

export function MoneyValue({
  amount,
  currency = "USD",
  locale = "en-US",
  className = "",
}: MoneyValueProps) {
  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).formatToParts(amount);

  return (
    <span className={\`taskly-money \${className}\`.trim()}>
      {parts.map((part, index) =>
        part.type === "integer" || part.type === "fraction" ? (
          <span className="taskly-tabular-digits" key={index}>
            {part.value}
          </span>
        ) : (
          <span key={index}>{part.value}</span>
        ),
      )}
    </span>
  );
}
