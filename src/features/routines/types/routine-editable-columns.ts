import type { WallClockTime } from "./wall-clock-time";

export interface RoutineEditableColumns {
  name: string;
  start_time: WallClockTime | null;
}
