export function formatMoney(
  amount: number,
  currency = "FCFA",
  locale = "fr-FR",
) {
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${currency}`;
}
