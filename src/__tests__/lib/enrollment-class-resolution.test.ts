import { describe, expect, it } from "vitest";

import {
  isEnrollmentClassOpen,
  resolveEnrollmentClassIdOrThrow,
} from "../../../supabase/functions/_shared/enrollment-class-resolution";

describe("resolveEnrollmentClassIdOrThrow", () => {
  it("prefers the direct class when it is open", () => {
    expect(
      resolveEnrollmentClassIdOrThrow({
        directClass: { id: "class-direct", status: "Aberta" },
      })
    ).toBe("class-direct");
  });

  it("rejects a closed direct class instead of substituting an open course class", () => {
    expect(() =>
      resolveEnrollmentClassIdOrThrow({
        directClass: { id: "class-direct", status: "Encerrada" },
      })
    ).toThrow("A turma selecionada não está mais disponível. Escolha outra turma.");
  });

  it("throws when no open class exists for the course", () => {
    expect(() =>
      resolveEnrollmentClassIdOrThrow({
        directClass: { id: "class-direct", status: "Encerrada" },
      })
    ).toThrow("A turma selecionada não está mais disponível. Escolha outra turma.");
  });

  it("does not treat a class that is not open as an enrollment target", () => {
    expect(isEnrollmentClassOpen({ status: "EmBreve" })).toBe(false);
    expect(isEnrollmentClassOpen({ status: "Cancelada" })).toBe(false);
  });
});
