import type { WallClockTime } from "./wall-clock-time";

export interface EditRoutineForm {
  name: string;
  start_time: WallClockTime | "";
}
