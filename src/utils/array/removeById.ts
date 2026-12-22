type Identifiable = { id: number | string };

export function removeById<T extends Identifiable>(list: T[], id: T["id"]): T[];
export function removeById<T extends Identifiable>(
  list: T[] | undefined,
  id: T["id"],
): T[] | undefined;
export function removeById<T extends Identifiable>(
  list: T[] | undefined,
  id: T["id"],
) {
  return list?.filter((item) => item.id !== id);
}
