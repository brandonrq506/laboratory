export type Option<TValue extends number | string = number> = {
  value: TValue;
  label: string;
  disabled?: boolean;
};
