import { describe, expect, it } from "vitest";
import { areaSummary, distanceM, finishBoundary, usableGpsFix, type LatLng } from "./geo";

const lat = 11.6765, lng = 10.1948;
const dy = (30.48 / 6378137) * 180 / Math.PI;
const dx = (15.24 / (6378137 * Math.cos(lat * Math.PI / 180))) * 180 / Math.PI;
const rectangle: LatLng[] = [{ lat, lng }, { lat, lng: lng + dx }, { lat: lat + dy, lng: lng + dx }, { lat: lat + dy, lng }];
describe("field measurement", () => {
  it("converts a 50ft by 100ft boundary to 464.5152 square metres and one standard plot", () => {
    const s = areaSummary(rectangle);
    expect(s.m2).toBeCloseTo(464.5152, 2);
    expect(s.ft2).toBeCloseTo(5000, 1);
    expect(s.plots).toBeCloseTo(1, 4);
  });
  it("calculates 50ft edge length in metres", () => {
    const a = rectangle[0], b = rectangle[1];
    if (!a || !b) throw new Error("Missing fixture");
    expect(distanceM(a, b)).toBeCloseTo(15.24, 3);
  });
  it("preserves area with reversed corner order", () => expect(areaSummary([...rectangle].reverse()).m2).toBeCloseTo(areaSummary(rectangle).m2, 5));
  it("finishes a recorded trail without manually marked corners", () => expect(finishBoundary([], rectangle)).toEqual(rectangle));
  it("uses marked corners instead of trail points", () => expect(finishBoundary(rectangle, [])).toEqual(rectangle));
  it("rejects unfinished and zero-area boundaries", () => {
    expect(() => finishBoundary(rectangle.slice(0, 2), rectangle)).toThrow();
    expect(() => finishBoundary([], [])).toThrow();
    expect(() => finishBoundary([], [{ lat, lng }, { lat, lng }, { lat, lng }])).toThrow();
  });
  it("rejects GPS readings worse than 10 metres or older than 15 seconds", () => {
    const fix = { lat, lng, acc: 10, timestamp: 100000 };
    expect(usableGpsFix(fix, 100000)).toBe(true);
    expect(usableGpsFix({ ...fix, acc: 11 }, 100000)).toBe(false);
    expect(usableGpsFix(fix, 115001)).toBe(false);
    expect(usableGpsFix({ ...fix, lat: NaN }, 100000)).toBe(false);
  });
});