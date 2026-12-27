export const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export function requiredStr(formData: FormData, key: string): string {
  const value = str(formData, key);
  if (!value) throw new Error(`Missing ${key}`);
  return value;
}
