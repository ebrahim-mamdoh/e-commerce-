import {
  AirVent,
  Bot,
  Box,
  Cast,
  CircleDot,
  Citrus,
  Cloud,
  Coffee,
  CookingPot,
  Droplets,
  Fan,
  Flame,
  Gift,
  Heater,
  Microwave,
  Package,
  Refrigerator,
  Sandwich,
  Scissors,
  Shirt,
  ShowerHead,
  Snowflake,
  Sparkle,
  Sparkles,
  Speaker,
  Square,
  Tv,
  UtensilsCrossed,
  Utensils,
  WandSparkles,
  WashingMachine,
  Wind,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  refrigerator: Refrigerator,
  flame: Flame,
  "cooking-pot": CookingPot,
  "air-vent": AirVent,
  tv: Tv,
  sparkles: Sparkles,
  sparkle: Sparkle,
  scissors: Scissors,
  "utensils-crossed": UtensilsCrossed,
  utensils: Utensils,
  "washing-machine": WashingMachine,
  microwave: Microwave,
  oven: Flame,
  fan: Fan,
  snowflake: Snowflake,
  heater: Heater,
  wind: Wind,
  coffee: Coffee,
  citrus: Citrus,
  sandwich: Sandwich,
  shirt: Shirt,
  shower: ShowerHead,
  droplets: Droplets,
  speaker: Speaker,
  cast: Cast,
  gift: Gift,
  box: Box,
  bot: Bot,
  wand: WandSparkles,
  cloud: Cloud,
  square: Square,
  "circle-dot": CircleDot,
  kettle: Coffee,
  vacuum: Wind,
  "air-fryer": CookingPot,
  blender: Citrus,
  mixer: CookingPot,
  grinder: Coffee,
  "food-processor": CookingPot,
};

export const CATEGORY_ICON_KEYS = Object.keys(map);

export function CategoryIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Icon = (name && map[name]) || Package;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.6} />;
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3Z" />
    </svg>
  );
}

export function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}
