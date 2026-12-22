type DateInTheLastValue = {
  amount: number;
  unit: "days" | "months";
};

// ISO 8601
type DateBetweenValue = {
  from: string;
  to: string;
};

type DateFilterValues = {
  is_null: boolean;
  is_in_the_last: DateInTheLastValue;
  is_equal_to: string;
  is_between: DateBetweenValue;
  is_after: string;
  is_before: string;
  is_on_or_after: string;
  is_on_or_before: string;
};

type ExactlyOne<T> = {
  [K in keyof T]: Record<K, T[K]> & Partial<Record<Exclude<keyof T, K>, never>>;
}[keyof T];

// Date filter operators (string = ISO 8601 date | 'yesterday' | 'today' | 'tomorrow')
export type DateFilterOperators = ExactlyOne<DateFilterValues>;

// String filter operators
export type StringFilterOperators = {
  eq?: string;
  contains?: string;
  starts_with?: string;
  ends_with?: string;
};

// Exact filter operators (for enums, IDs, etc.)
export type ExactFilterOperators<T = string> = {
  eq?: T;
  not_eq?: T;
};

export type SortParams<TField extends string> = {
  sort_by: TField;
  sort_order: "asc" | "desc";
};
