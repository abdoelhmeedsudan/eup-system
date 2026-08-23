// Maps backend modelErrors (PascalCase keys, e.g. "Code": ["A CourseCategory with this Code already exists"])
// onto the camelCase field names used by form state, so the message renders under the right input.
export function modelErrorsToFieldErrors(
  modelErrors: Record<string, string[]> | null | undefined
): Record<string, string> {
  if (!modelErrors) return {};
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(modelErrors)) {
    const fieldName = key.charAt(0).toLowerCase() + key.slice(1);
    result[fieldName] = messages.join(", ");
  }
  return result;
}
