const capitalizeFirstLetter = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

const formatLeaveDays = (value) => {
  const numericValue = Number(value);
  const normalized = Number.isFinite(numericValue) ? numericValue : 0;
  const rounded = Math.round(normalized * 100) / 100;
  const absolute = Math.abs(rounded);
  const formattedNumber =
    Number.isInteger(absolute) || Number.isNaN(absolute)
      ? absolute.toString()
      : absolute.toFixed(2).replace(/\.?0+$/, "");
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${formattedNumber} days`;
};

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (value) => {
  const n = Math.round(Number(value || 0) * 100) / 100;
  return `${n} ${n === 1 ? "day" : "days"}`;
};

/**
 * Which months a cycle's deduction came from, most recent first, e.g.
 * "Latest: Nov 2026 · 0.5 day · Earlier: Oct 1 day". Empty when nothing was deducted.
 * `months` is the API's deduction_months: [{ month: 1-12, deduction }], newest first.
 */
const formatDeductionMonths = (months, year) => {
  if (!Array.isArray(months) || months.length === 0) return "";
  const [latest, ...earlier] = months;
  const latestText = `Latest: ${SHORT_MONTHS[latest.month - 1]}${year ? ` ${year}` : ""} · ${dayText(latest.deduction)}`;
  if (earlier.length === 0) return latestText;
  return `${latestText} · Earlier: ${earlier
    .map((m) => `${SHORT_MONTHS[m.month - 1]} ${dayText(m.deduction)}`)
    .join(", ")}`;
};

export { capitalizeFirstLetter, formatLeaveDays, formatDeductionMonths };
