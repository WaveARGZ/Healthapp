import assert from "node:assert/strict";
import test from "node:test";
import { lakeTime } from "../lib/utils/lake-time.ts";

// No Z suffix: local wall time, regardless of the device's time zone.
for (const [clock, expected, boundary] of [
  ["00:00:00", "night", "05:00"],
  ["04:59:59.999", "night", "05:00"],
  ["05:00:00", "morning", "11:00"],
  ["10:59:59.999", "morning", "11:00"],
  ["11:00:00", "day", "18:00"],
  ["17:59:59.999", "day", "18:00"],
  ["18:00:00", "night", "05:00"],
  ["23:59:59.999", "night", "05:00"],
]) {
  test(`lake at ${clock} shows ${expected} until ${boundary}`, () => {
    const now = new Date(`2026-12-31T${clock}`);
    const date = now.getHours() >= 18 ? "2027-01-01" : "2026-12-31";
    const { period, next } = lakeTime(now);
    assert.equal(period, expected);
    assert.deepEqual(next, new Date(`${date}T${boundary}:00`));
    assert.notEqual(lakeTime(next).period, period);
  });
}
