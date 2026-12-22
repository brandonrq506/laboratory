export type SortParams<TField extends string> = {
  sort_by: TField;
  sort_order: "asc" | "desc";
};
