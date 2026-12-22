export type Option<TValue extends number | string = number> = {
  value: TValue;
  label: string;
  disabled?: boolean;
};

export interface EnhancedOption<T = unknown> extends Option {
  data: T;
}
