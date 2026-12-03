import { describe, expect, it } from "vitest";
import { isNeedCurrent, saoPauloToday } from "./need-validity";

describe("donation need validity", () => {
  it("uses the calendar date in São Paulo rather than UTC", () => {
    expect(saoPauloToday(new Date("2026-12-03T02:59:59Z"))).toBe("2026-12-02");
    expect(saoPauloToday(new Date("2026-12-03T03:00:00Z"))).toBe("2026-12-03");
  });

  it("keeps undated needs and includes the expiry day", () => {
    expect(isNeedCurrent(null, "2026-12-03")).toBe(true);
    expect(isNeedCurrent("2026-12-03", "2026-12-03")).toBe(true);
    expect(isNeedCurrent("2026-12-04", "2026-12-03")).toBe(true);
    expect(isNeedCurrent("2026-12-02", "2026-12-03")).toBe(false);
  });

  it("rejects malformed or impossible dates", () => {
    for (const expiry of ["", "tomorrow", "2027-99-99", "2027-02-29", "2027-04-31", "2027-2-01"]) {
      expect(isNeedCurrent(expiry, "2026-12-03")).toBe(false);
    }
    expect(isNeedCurrent("2028-02-29", "2028-02-28")).toBe(true);
    expect(isNeedCurrent("2028-02-29", "invalid")).toBe(false);
  });
});
