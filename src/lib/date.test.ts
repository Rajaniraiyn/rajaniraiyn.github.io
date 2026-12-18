import { expect, test } from "bun:test";
import { formatDate } from "./date";

test("formats months and days as month and year, in UTC", () => {
  expect(formatDate("2024-06")).toBe("Jun 2024");
  expect(formatDate("2024-12-31")).toBe("Dec 2024");
  expect(formatDate("2026-01-01")).toBe("Jan 2026");
  expect(formatDate("Present")).toBe("Present");
});
