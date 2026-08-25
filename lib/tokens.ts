import { customAlphabet } from "nanoid";

const slugAlphabet = customAlphabet("abcdefghijkmnopqrstuvwxyz23456789", 10);
const secretAlphabet = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  28,
);

export function newSlug() {
  return slugAlphabet();
}

export function newEditToken() {
  return secretAlphabet();
}

export function newId() {
  return secretAlphabet(21);
}
