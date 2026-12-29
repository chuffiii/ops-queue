import { test, expect } from "vitest";
import { requestSchema } from "../lib/validation";

test("valid request", () => {
  const result = requestSchema.safeParse({
    title: "Fix login issue",
    priority: 1,
    skill: "api",
    effortPoints: 3,
  });

  expect(result.success).toBe(true);
});

test("invalid priority", () => {
  const result = requestSchema.safeParse({
    title: "Fix login issue",
    priority: 8,
    skill: "api",
    effortPoints: 3,
  });

  expect(result.success).toBe(false);
});

test("invalid skill", () => {
  const result = requestSchema.safeParse({
    title: "Fix login issue",
    priority: 1,
    skill: "unknown",
    effortPoints: 3,
  });

  expect(result.success).toBe(false);
});