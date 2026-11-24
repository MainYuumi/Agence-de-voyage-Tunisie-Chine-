import { randomInt } from "crypto";

// No 0/O/1/I, so a reference can be read aloud or copied by hand without ambiguity.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeReference(prefix = "JS"): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}-${new Date().getUTCFullYear()}-${code}`;
}
