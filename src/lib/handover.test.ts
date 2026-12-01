import { describe, expect, it } from "vitest";
import { requireHandoverOwner, requireOwnerCandidate } from "./handover";

describe("owner handover", () => {
  it("requires a different registered account", () => {
    expect(() => requireOwnerCandidate("old", "old", true)).toThrow();
    expect(() => requireOwnerCandidate("new", "old", true)).not.toThrow();
  });
  it("requires a verified email before granting access", () => {
    expect(() => requireOwnerCandidate("new", "old", false)).toThrow();
  });
  it("requires the new owner to sign in before removing the old account", () => {
    expect(() => requireHandoverOwner("old", "new", "old")).toThrow();
    expect(() => requireHandoverOwner("stranger", "new", "old")).toThrow();
    expect(() => requireHandoverOwner("new", "new", "old")).not.toThrow();
  });
});