import { describe, expect, it } from "vitest";
import { isStrongPassword, isValidEmail, normaliseText } from "./validation";

describe("input validation", () => {
  it("trims, removes control characters and limits text", () => {
    expect(normaliseText("  hello\u0000world  ", 5)).toBe("hello");
  });

  it("accepts valid email syntax and rejects malformed addresses", () => {
    expect(isValidEmail("resident@example.in")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("resident@localhost")).toBe(false);
  });

  it("requires a long password with lower, upper and numeric characters", () => {
    expect(isStrongPassword("VillageSecure2026")).toBe(true);
    expect(isStrongPassword("password")).toBe(false);
    expect(isStrongPassword("VillageSecureOnly")).toBe(false);
  });
});
