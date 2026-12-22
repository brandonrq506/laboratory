import type { WallClockTime } from "./routine";

export interface EditRoutineForm {
  name: string;
  start_time: WallClockTime | "";
}

export interface RoutineForm {
  name: string;
}
