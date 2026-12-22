import type { SortParams } from "./sortParams";

export type ApiQueryOptions<TFilter, TSortField extends string = never> = {
  filter?: TFilter;
  sort?: SortParams<TSortField>;
};
