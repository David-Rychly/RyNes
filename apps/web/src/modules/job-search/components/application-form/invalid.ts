/** `aria-invalid` and `aria-describedby` for a control whose error shows as `${id}-error`. */
export const invalid = (id: string, error?: { message?: string }) => ({
  "aria-invalid": !!error || undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});
