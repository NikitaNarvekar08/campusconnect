import { BookOpen, FlaskConical, Laptop, Package, PenLine } from "lucide-react";

const ICONS = {
  books: BookOpen,
  electronics: Laptop,
  stationery: PenLine,
  "lab-equipment": FlaskConical,
};

export default function CategoryIcon({ slug, size = 24 }) {
  const Icon = ICONS[slug] ?? Package;
  return <Icon size={size} />;
}