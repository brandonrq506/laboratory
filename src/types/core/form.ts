import type {
  FieldNamesMarkedBoolean,
  FieldPathByValue,
  FieldValues,
  UseControllerProps,
} from "react-hook-form";
import type { Option } from "./option";

export type DirtyFields<T extends FieldValues> = Partial<
  Readonly<FieldNamesMarkedBoolean<T>>
>;

export type OptionControllerProps<T extends FieldValues> = UseControllerProps<
  T,
  FieldPathByValue<T, Option | null>
>;
