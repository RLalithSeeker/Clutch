export type Level = "calm" | "nudge" | "plan" | "assist" | "rescue";

export interface MicroStep { text: string; minutes: number; done: boolean; }

export interface Task {
  id: string;
  title: string;
  notes?: string;
  deadline: string;
  effortMins: number;
  importance: 1 | 2 | 3 | 4 | 5;
  progress: number;
  microSteps?: MicroStep[];
  draft?: string;
  createdAt: string;
}

export interface Profile {
  slipRate: number;
  persona?: 'Tough Love' | 'Cheerleader' | 'Chill Friend' | 'Helpful Assistant';
}

export interface State {
  tasks: Task[];
  profile: Profile;
}
