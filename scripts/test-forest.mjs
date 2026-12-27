import assert from "node:assert/strict";
import test from "node:test";
import { countRecords, growth, defaultAvatar, readAvatar, stages } from "../lib/avatar.ts";
import { requestedDay } from "../lib/utils/date.ts";

test("count saved records across sources without repeating edits or counting scheduled entries", () => {
  const book = {
    workouts: [{ id: "w", performedAt: "2026-12-16" }],
    meals: [
      { id: "w", recordedAt: "2026-12-16" },
      { id: "w", recordedAt: "2026-12-16" },
    ],
    weights: [
      { id: "x", measuredOn: "2026-12-15" },
      { id: "y", measuredOn: "2026-12-17" },
    ],
    photos: [{ id: "a", capturedAt: "2026-12-16" }],
    burns: [{ id: "b", performedAt: "2026-12-13" }],
  };
  const tally = countRecords(book, "2026-12-16");
  assert.equal(tally.total, 5);
  assert.equal(tally.days, 3);
  assert.equal(tally.today, 3);
  assert.equal(countRecords({ ...book, meals: [] }, "2026-12-16").total, 4);
});
test("equipment changes precisely at each milestone", () => {
  for (const [i, stage] of stages.entries()) {
    assert.equal(growth(stage.at).stage, stage);
    if (i) assert.equal(growth(stage.at - 1).stage, stages[i - 1]);
  }
  assert.equal(growth(600).fraction, 1);
});
test("restore only valid local appearance settings", () => {
  assert.deepEqual(
    readAvatar({ name: [], hidden: "yes", skin: "fake", shirt: "pine", hair: "bob", other: true }),
    { ...defaultAvatar, hair: "bob" },
  );
});
test("recording links accept real past or current local dates only", () => {
  for (const date of ["2026-02-29", "2026-12-17", "yesterday", ""])
    assert.equal(requestedDay("?date=" + date, "2026-12-16"), null);
  assert.equal(requestedDay("?date=2024-02-29", "2026-12-16"), "2024-02-29");
});
