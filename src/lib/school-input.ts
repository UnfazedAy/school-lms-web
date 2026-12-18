const VALID = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

// Accepts "greenridge", "greenridge.scuflow.com" or a pasted URL.
export function parseSchoolInput(raw: string): string | null {
  const s = raw.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split(":")[0];
  const label = s.split(".")[0];
  return VALID.test(label) && !label.includes("--") ? label : null;
}