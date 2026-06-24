import { Task, Profile, Level } from "./types";

export function panicScore(t: Task, now: Date, profile: Profile): number {
  const timeLeftMin = (new Date(t.deadline).getTime() - now.getTime()) / 60000;
  if (timeLeftMin <= 0) return 100;
  const effortLeftMin = t.effortMins * (1 - t.progress);
  const pressure = Math.min(effortLeftMin / Math.max(timeLeftMin, 1), 1); // 0..1
  const base = pressure * 70;
  const urgency =
    timeLeftMin <= 60 ? 30 :
    timeLeftMin <= 360 ? 24 :
    timeLeftMin <= 1440 ? 16 :
    timeLeftMin <= 4320 ? 8 : 0;
  const importance = (t.importance - 3) * 5;        // -10..+10
  const slipBoost = (profile.slipRate ?? 0.3) * 10; // 0..10
  return Math.max(0, Math.min(100, Math.round(base + urgency + importance + slipBoost)));
}

export function levelFor(p: number): Level {
  if (p >= 88) return "rescue";
  if (p >= 70) return "assist";
  if (p >= 50) return "plan";
  if (p >= 25) return "nudge";
  return "calm";
}

export const LEVEL_COLOR: Record<Level,string> = {
  calm: "#10b981",   // emerald
  nudge: "#84cc16",  // lime
  plan: "#f59e0b",   // amber
  assist: "#f97316", // orange
  rescue: "#ef4444", // red
};

export function computePanic(task: Task, profileSlipRate: number = 0.3): number {
  return panicScore(task, new Date(), { slipRate: profileSlipRate });
}

export function getPanicLevel(panic: number): 'CALM' | 'NUDGE' | 'PLAN' | 'ASSIST' | 'RESCUE' {
  const l = levelFor(panic);
  return l.toUpperCase() as any;
}


export function getPanicColorClasses(level: string) {
  switch (level) {
    case 'CALM': return { text: 'text-emerald-500', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/50', fill: 'stroke-emerald-500', border: 'border-emerald-500' };
    case 'NUDGE': return { text: 'text-lime-500', bg: 'bg-lime-500/10', ring: 'ring-lime-500/50', fill: 'stroke-lime-500', border: 'border-lime-500' };
    case 'PLAN': return { text: 'text-amber-500', bg: 'bg-amber-500/10', ring: 'ring-amber-500/50', fill: 'stroke-amber-500', border: 'border-amber-500' };
    case 'ASSIST': return { text: 'text-orange-500', bg: 'bg-orange-500/10', ring: 'ring-orange-500/50', fill: 'stroke-orange-500', border: 'border-orange-500' };
    case 'RESCUE': return { text: 'text-red-500', bg: 'bg-red-500/10', ring: 'ring-red-500/50', fill: 'stroke-red-500', border: 'border-red-500' };
    default: return { text: 'text-slate-500', bg: 'bg-slate-500/10', ring: 'ring-slate-500/50', fill: 'stroke-slate-500', border: 'border-slate-500' };
  }
}

export function formatTimeLeft(deadlineIso: string): string {
  const timeLeftMin = (new Date(deadlineIso).getTime() - new Date().getTime()) / 60000;
  if (timeLeftMin <= 0) return 'OVERDUE';
  if (timeLeftMin < 60) return `${Math.ceil(timeLeftMin)}m`;
  const hrs = Math.floor(timeLeftMin / 60);
  const mins = Math.floor(timeLeftMin % 60);
  if (hrs < 24) return `${hrs}h ${mins}m`;
  const days = Math.floor(hrs / 24);
  const remainingHrs = hrs % 24;
  if (days >= 2 && remainingHrs === 0) return `>${days}d`;
  return `${days}d ${remainingHrs}h`;
}
