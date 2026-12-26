import assert from "node:assert/strict";
import test from "node:test";
import { makePlan, stats, timeAfter, treadmill } from "../app/ios-preview/model.ts";

test("progression applies only to the next session of the same type and respects the caps", () => {
  const rows = makePlan(100, 110, 2.5, ["余裕あり", "回数不足", "余裕あり", "欠席", "余裕あり", "ぎりぎり"]);
  assert.deepEqual(
    rows.map((r) => r.kg),
    [80, 70, 82.5, 67.5, 85, 67.5, 85, 67.5],
  );
  assert.deepEqual(
    makePlan(100, 110, 2.5, Array(8).fill("余裕あり"))
      .slice(-2)
      .map((r) => r.kg),
    [85, 75],
  );
  assert.equal(makePlan(93, 100, 2.5, [])[0].kg, 72.5);
});
test("measured goals, invalid input and pain stop recommendations", () => {
  assert.match(makePlan(100, 100, 2.5, []), /到達/);
  assert.match(makePlan(100, 110, 10, []), /5%/);
  assert.match(makePlan(NaN, 110, 2.5, []), /正の数/);
  assert.ok(
    makePlan(100, 110, 2.5, ["痛みあり"])
      .slice(1)
      .every((r) => r === null),
  );
});
test("distance integrates speed by interval; blank incline differs from zero", () => {
  const segment = { minutes: "10", speed: "6", incline: "0" };
  assert.deepEqual(treadmill([segment, { ...segment, speed: "9", incline: "5" }]), { minutes: 20, km: 2.5 });
  for (const invalid of [{ incline: "" }, { minutes: "0" }, { speed: "-1" }])
    assert.equal(treadmill([{ ...segment, ...invalid }]), null);
});
test("week to date excludes missing entries and future days, retaining zero", () => {
  assert.deepEqual(stats([100, null, 0, 300], 3), { days: 2, sum: 100, mean: 50 });
  assert.equal(stats([null], 1).mean, null);
});
test("time offsets indicate a change of day", () => {
  assert.equal(timeAfter("12:00", 30), "12:30");
  assert.equal(timeAfter("01:15", -120), "前日 23:15");
  assert.equal(timeAfter("23:30", 30), "翌日 00:00");
});
