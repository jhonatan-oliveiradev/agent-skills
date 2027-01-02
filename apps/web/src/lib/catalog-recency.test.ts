import { describe, it, expect } from "vitest";
import { resolveRecency } from "./catalog-recency";

const publishedAt = "2027-01-02T12:00:00Z";
const at = (value: string) => Date.parse(value);
describe("catalog recency", () => {
  it("shows new for exactly fourteen days before expiring", () => {
    expect(resolveRecency({ publishedAt }, at("2027-01-02T11:59:59Z"))).toBeNull();
    expect(resolveRecency({ publishedAt }, at("2027-01-16T11:59:59Z"))).toBe("new");
    expect(resolveRecency({ publishedAt }, at("2027-01-16T12:00:00Z"))).toBeNull();
  });
  it("gives new precedence, then updated for seven days", () => {
    const item = { publishedAt, updatedAt: "2027-01-14" };
    expect(resolveRecency(item, at("2027-01-15T12:00:00Z"))).toBe("new");
    expect(resolveRecency(item, at("2027-01-16T12:00:00Z"))).toBe("updated");
    expect(resolveRecency(item, at("2027-01-21T00:00:00Z"))).toBeNull();
  });
  it("never labels planned packs, invalid dates or future changes", () => {
    const now = at("2027-01-02T12:00:00Z");
    expect(resolveRecency({ publishedAt, status: "planned" }, now)).toBeNull();
    expect(resolveRecency({ publishedAt: "2027-02-30T00:00:00Z" }, now)).toBeNull();
    expect(resolveRecency({ updatedAt: "2027-01-03" }, now)).toBeNull();
    expect(resolveRecency({}, now)).toBeNull();
    expect(resolveRecency({ publishedAt, updatedAt: "2027-01-02" }, at("2027-01-17T00:00:00Z"))).toBeNull();
  });
});
