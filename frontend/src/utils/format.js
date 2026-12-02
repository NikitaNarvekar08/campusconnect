export const CURRENCY = "INR";

export function formatPrice(value) {
  const number = Number(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: Number.isInteger(number) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(number);
}

export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

export function conditionLabel(value) {
  return CONDITIONS.find((condition) => condition.value === value)?.label ?? value;
}