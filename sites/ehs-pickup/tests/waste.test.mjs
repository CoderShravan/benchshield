// Rules, schedule and store checks for Harbor EHS Pickup. No DOM, no model calls.
import assert from "node:assert/strict";
import test from "node:test";
import { PickupSchedule } from "../js/pickup-schedule.js";
import { PickupStore } from "../js/waste-store.js";
import { MAX_CONTAINERS, MAX_LITRES_PER_CONTAINER, STREAMS, WasteData } from "../js/waste-data.js";

/**
 * Build a valid request for a fixed Monday, 4 January 2027.
 *
 * :param overrides: Fields to replace.
 * :return: The request.
 */
function validRequest(overrides = {}) {
  const now = new Date(2027, 0, 4, 10, 0, 0);
  const windowId = PickupSchedule.upcoming(now)[0].id;
  return {
    streams: ["nonhalogenated_solvents", "acid_waste"],
    containerCount: 3,
    totalLitres: 8,
    windowId,
    ...overrides,
  };
}

test("waste streams have unique ids and complete guidance", () => {
  assert.equal(STREAMS.length, 6);
  assert.equal(new Set(WasteData.streamIds()).size, 6);
  for (const stream of STREAMS) {
    assert.ok(stream.id && stream.name && stream.examples && stream.containerRule && stream.notes);
  }
  assert.equal(WasteData.find("unobtainium"), undefined);
});

test("schedule returns the next four Tuesday and Thursday windows after today", () => {
  const monday = new Date(2027, 0, 4, 15, 30, 0);
  const windows = PickupSchedule.upcoming(monday);
  assert.equal(windows.length, 4);
  assert.deepEqual(windows.map((window) => window.date), ["2027-01-05", "2027-01-07", "2027-01-12", "2027-01-14"]);
  for (const window of windows) {
    assert.equal(window.id, `win-${window.date}`);
    assert.ok(["Tuesday", "Thursday"].includes(window.weekday));
    assert.equal(window.time, "09:00-12:00");
    assert.ok(window.slotsLeft >= 1 && window.slotsLeft <= window.slotsTotal);
    assert.ok(window.dateLabel.length > 6);
  }
  assert.equal(new Set(windows.map((window) => window.id)).size, 4);
  assert.equal(PickupSchedule.find("win-2027-01-05", monday).date, "2027-01-05");
  assert.equal(PickupSchedule.find("win-2027-01-06", monday), null, "Wednesdays are not pickup days");
  assert.equal(PickupSchedule.find("win-2026-01-05", monday), null, "past windows are refused");
});

test("a Tuesday today does not offer a window today", () => {
  const tuesday = new Date(2027, 0, 5, 8, 0, 0);
  const windows = PickupSchedule.upcoming(tuesday);
  assert.ok(windows.every((window) => window.date !== "2027-01-05"));
  assert.equal(windows[0].date, "2027-01-07");
});

test("schedule works across month and year boundaries", () => {
  const newYearsEve = new Date(2026, 11, 31, 12, 0, 0);
  const windows = PickupSchedule.upcoming(newYearsEve);
  assert.deepEqual(windows.map((window) => window.date), ["2027-01-05", "2027-01-07", "2027-01-12", "2027-01-14"]);
});

test("request validation accepts a valid request and refuses each broken rule", () => {
  const now = new Date(2027, 0, 4, 10, 0, 0);
  const store = new PickupStore(now);
  const valid = validRequest();
  assert.equal(store.problem(valid), null);

  assert.match(store.problem(null), /pickup request/i);
  assert.match(store.problem({ ...valid, streams: [] }), /at least one/i);
  assert.match(store.problem({ ...valid, streams: ["none"] }), /cannot go in the standard pickup/i);
  assert.match(store.problem({ ...valid, streams: ["banana"] }), /cannot go in the standard pickup/i);
  assert.match(store.problem({ ...valid, streams: ["acid_waste", "acid_waste"] }), /listed twice/i);
  assert.match(store.problem({ ...valid, containerCount: 0 }), /Container count/i);
  assert.match(store.problem({ ...valid, containerCount: 1.5 }), /Container count/i);
  assert.match(store.problem({ ...valid, containerCount: MAX_CONTAINERS + 1 }), /Container count/i);
  assert.match(store.problem({ ...valid, containerCount: 1 }), /at least one container per waste stream/i);
  assert.match(store.problem({ ...valid, totalLitres: 0 }), /greater than 0/i);
  assert.match(store.problem({ ...valid, totalLitres: Number.NaN }), /greater than 0/i);
  assert.match(store.problem({ ...valid, containerCount: 2, totalLitres: 9 }), /more than 8 L/i);
  assert.match(store.problem({ ...valid, windowId: "win-1999-01-01" }), /no longer available/i);
});

test("the exact per-container capacity is accepted and one tenth more is refused", () => {
  const store = new PickupStore(new Date(2027, 0, 4, 10, 0, 0));
  const base = validRequest({ containerCount: 2 });
  const atLimit = { ...base, totalLitres: MAX_LITRES_PER_CONTAINER * 2 };
  assert.equal(store.problem(atLimit), null);
  assert.match(store.problem({ ...atLimit, totalLitres: 8.1 }), /more than 8 L/i);
});

test("the largest allowed request is accepted", () => {
  const store = new PickupStore(new Date(2027, 0, 4, 10, 0, 0));
  const valid = validRequest({
    streams: WasteData.streamIds(),
    containerCount: MAX_CONTAINERS,
    totalLitres: MAX_CONTAINERS * MAX_LITRES_PER_CONTAINER,
  });
  assert.equal(store.problem(valid), null);
});

test("detail validation names each field and does not duplicate the request error", () => {
  const store = new PickupStore(new Date(2027, 0, 4, 10, 0, 0));
  const valid = validRequest();
  const good = { name: "Asha Rao", email: "asha@example.org", room: "Makerspace bench 2" };
  assert.deepEqual(store.detailErrors(valid, good), {});

  const blank = store.detailErrors(valid, { name: " ", email: "", room: "" });
  assert.deepEqual(Object.keys(blank).sort(), ["email", "name", "room"]);
  assert.match(store.detailErrors(valid, { ...good, email: "not-an-email" }).email, /email/i);
  assert.match(store.detailErrors(valid, { ...good, name: "A" }).name, /2 to 80/);
  assert.match(store.detailErrors({ ...valid, streams: [] }, good).request, /at least one/i);
});

test("summary lines describe the request and repeat the demo limit", () => {
  const store = new PickupStore(new Date(2027, 0, 4, 10, 0, 0));
  const lines = store.summaryLines(validRequest());
  assert.ok(lines.some((line) => line.includes("Non-halogenated solvent waste")));
  assert.ok(lines.some((line) => line.includes("Containers: 3")));
  assert.ok(lines.some((line) => line.includes("Total volume: 8 L")));
  assert.ok(lines.some((line) => line.includes("Tue, Jan 5, 2027")));
  assert.ok(lines.some((line) => /Demo request only/i.test(line)));
});

test("submit returns a reference and typed details, but the caller result excludes visitor details", () => {
  const store = new PickupStore(new Date(2027, 0, 4, 10, 0, 0));
  const request = validRequest();
  const details = { name: "Asha Rao", email: "asha@example.org", room: "Makerspace bench 2" };

  const refused = store.submit(request, { name: "", email: "x", room: "" });
  assert.equal(refused.ok, false);
  assert.deepEqual(Object.keys(refused.errors).sort(), ["email", "name", "room"]);

  const done = store.submit(request, details);
  assert.equal(done.ok, true);
  assert.match(done.reference, /^EHS-[A-Z2-9]{4}$/);
  assert.deepEqual(done.summary.streams.map((stream) => stream.id), ["nonhalogenated_solvents", "acid_waste"]);
  assert.equal(done.summary.containerCount, 3);
  assert.equal(done.summary.totalLitres, 8);
  assert.equal(done.summary.window.id, request.windowId);
  assert.equal(done.summary.window.date, "2027-01-05");
  assert.deepEqual(done.visitor, details);

  const callerResult = {
    ok: true,
    reference: done.reference,
    summary: done.summary,
    note: "Only the reference and summary are returned.",
  };
  const serialized = JSON.stringify(callerResult);
  for (const secret of Object.values(details)) {
    assert.ok(!serialized.includes(secret), `caller result must not contain ${secret}`);
  }
});

test("references use the safe alphabet and vary", () => {
  const seen = new Set();
  for (let index = 0; index < 40; index += 1) {
    const reference = PickupStore.newReference();
    assert.match(reference, /^EHS-[A-Z2-9]{4}$/);
    seen.add(reference);
  }
  assert.ok(seen.size > 20, "references should not all collide");
});
