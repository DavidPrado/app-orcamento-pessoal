import {
  Briefcase,
  Car,
  CreditCard,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  PiggyBank,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  briefcase: { label: "Trabalho", icon: Briefcase },
  laptop: { label: "Freelance", icon: Laptop },
  "trending-up": { label: "Investimentos", icon: TrendingUp },
  "plus-circle": { label: "Outros ganhos", icon: PlusCircle },
  home: { label: "Moradia", icon: Home },
  utensils: { label: "Alimentação", icon: Utensils },
  car: { label: "Transporte", icon: Car },
  "heart-pulse": { label: "Saúde", icon: HeartPulse },
  "gamepad-2": { label: "Lazer", icon: Gamepad2 },
  "graduation-cap": { label: "Educação", icon: GraduationCap },
  "shopping-bag": { label: "Compras", icon: ShoppingBag },
  "credit-card": { label: "Cartão", icon: CreditCard },
  "piggy-bank": { label: "Poupança", icon: PiggyBank },
  wallet: { label: "Carteira", icon: Wallet },
  sparkles: { label: "Assinaturas", icon: Sparkles },
  tag: { label: "Geral", icon: Tag },
};

export function CategoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "briefcase":
      return <Briefcase className={className} />;
    case "laptop":
      return <Laptop className={className} />;
    case "trending-up":
      return <TrendingUp className={className} />;
    case "plus-circle":
      return <PlusCircle className={className} />;
    case "home":
      return <Home className={className} />;
    case "utensils":
      return <Utensils className={className} />;
    case "car":
      return <Car className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "gamepad-2":
      return <Gamepad2 className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "piggy-bank":
      return <PiggyBank className={className} />;
    case "wallet":
      return <Wallet className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    default:
      return <Tag className={className} />;
  }
}

export const COLOR_PALETTE = [
  "#0f766e",
  "#16a34a",
  "#2563eb",
  "#9333ea",
  "#e11d48",
  "#dc2626",
  "#ea580c",
  "#d97706",
  "#0d9488",
  "#64748b",
];
