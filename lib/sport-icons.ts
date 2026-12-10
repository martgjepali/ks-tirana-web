import type { IconName } from "@/components/Icons";
import { groupOf } from "./sport-groups";

/** Icons that differ from the discipline's group icon. */
const ICONS: Record<string, IconName> = {
  karate: "karate",
  xhudo: "judo",
  judo: "judo",
  boks: "boxing",
  taekwondo: "taekwondo",
  mma: "mma",
  peshengritje: "weights",
  ciklizem: "bike",
  pingpong: "pingpong",
  bilardo: "billiards",
  shah: "chess",
  qitje: "target",
  tenis: "tennis",
};

export const sportIcon = (slug: string): IconName => ICONS[slug] ?? groupOf(slug).icon;
