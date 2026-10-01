import { describe, expect, it } from "vitest";

import { getTrainingClassOperationalStatusAt } from "@/lib/enrollment-class-resolution";

const baseClass = {
  startDate: "2026-09-01",
  endDate: "2026-09-30",
  modality: "Ao vivo online" as const,
};

describe("getTrainingClassOperationalStatusAt", () => {
  it("closes an open class after its final São Paulo civil day", () => {
    expect(getTrainingClassOperationalStatusAt({ ...baseClass, status: "Inscrições abertas" }, new Date("2026-10-01T03:00:00.000Z")))
      .toBe("Encerrada");
  });

  it("keeps the final day open and recorded classes without an end date continuous", () => {
    expect(getTrainingClassOperationalStatusAt({ ...baseClass, status: "Inscrições abertas" }, new Date("2026-10-01T02:59:59.000Z")))
      .toBe("Inscrições abertas");
    expect(getTrainingClassOperationalStatusAt({
      startDate: "2020-01-01",
      endDate: "",
      modality: "Gravado",
      status: "Inscrições abertas",
    }, new Date("2026-10-01T03:00:00.000Z"))).toBe("Inscrições abertas");
  });

  it("never reopens a manually closed class", () => {
    expect(getTrainingClassOperationalStatusAt({ ...baseClass, status: "Encerrada" }, new Date("2026-09-20T15:00:00.000Z")))
      .toBe("Encerrada");
  });
});
