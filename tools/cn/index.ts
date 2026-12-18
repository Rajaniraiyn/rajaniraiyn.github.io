export type ClassValue =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | readonly ClassValue[]
  | { readonly [name: string]: unknown };

const parts = (value: ClassValue): string[] =>
  !value || value === true
    ? []
    : typeof value !== "object"
      ? [String(value)]
      : Array.isArray(value)
        ? value.flatMap(parts)
        : Object.entries(value).flatMap(([name, on]) => (on ? [name] : []));

export const cn = (...values: ClassValue[]) => values.flatMap(parts).join(" ");
