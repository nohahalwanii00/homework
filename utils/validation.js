export function isValidJSON(value) {
  if (typeof value === "string") {
    try {
      JSON.parse(value);
      return true;
    } catch {
      return false;
    }
  }
  return value !== null && typeof value === "object";
}
