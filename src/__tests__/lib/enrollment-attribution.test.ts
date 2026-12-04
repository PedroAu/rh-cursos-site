import { describe, expect, it } from "vitest";
import {
  attributionFromQuery,
  CAMPAIGN_EXPORT_BATCH_SIZE,
  checkoutQuery,
  parseEnrollmentAttribution,
  replaceCheckoutClass,
} from "@edge/_shared/enrollment-attribution";

const valid = {
  classId: "class-2026-1207-auditoria",
  utm_campaign: "D2026-05",
  utm_source: "linkedin",
  utm_medium: "organic_social",
  utm_content: "linkedin-01",
};

describe("attribution from an enrollment campaign URL", () => {
  it("carries the linked class and four tags from the course into checkout", () => {
    const query = new URLSearchParams({ ...valid, email: "test@example.invalid", ref: "ignore" });
    const firstAccess = new Date(Date.now() - 60_000).toISOString();
    const attribution = attributionFromQuery(query, firstAccess);
    expect(attribution).toEqual({ ...valid, capturedAt: firstAccess });
    const checkout = checkoutQuery(valid.classId, attribution);
    expect(attributionFromQuery(checkout)).toEqual(attribution);
    expect(checkout.has("email")).toBe(false);
    expect(checkout.has("ref")).toBe(false);
  });

  it("strips marketing tags when someone chooses a different class", () => {
    const tracking = checkoutQuery(valid.classId, valid);
    expect(replaceCheckoutClass(tracking, "class-other").toString()).toBe("classId=class-other");
    expect(checkoutQuery("class-other", valid).toString()).toBe("classId=class-other");
    expect(parseEnrollmentAttribution(valid, "class-other")).toBeUndefined();
    expect(replaceCheckoutClass(tracking, valid.classId)).toEqual(tracking);
  });

  it("ignores partial, ambiguous and invalid tags without collecting arbitrary parameters", () => {
    const query = new URLSearchParams(valid);
    query.append("utm_source", "instagram");
    expect(attributionFromQuery(query)).toBeUndefined();
    expect(parseEnrollmentAttribution({ ...valid, utm_content: "nome@empresa.test" })).toBeUndefined();
    expect(parseEnrollmentAttribution({ ...valid, utm_source: "unknown" })).toBeUndefined();
    expect(parseEnrollmentAttribution({ ...valid, notes: "unused" })).toEqual(valid);
  });

  it("keeps a maximal sales batch below the agency request limit", () => {
    const maxToken = "a".repeat(80);
    const row = {
      reference: maxToken,
      status: "pre_inscricao",
      started_on: "2026-12-03",
      changed_on: "2026-12-03",
      origin: {
        classId: maxToken,
        utm_campaign: maxToken,
        utm_source: "linkedin-newsletter",
        utm_medium: maxToken,
        utm_content: maxToken,
        capturedAt: "2026-12-03T00:00:00.000Z",
      },
      preregistered_on: "2026-12-03",
    };
    const request = {
      action: "tracking_import",
      actor: maxToken,
      record: { class_id: maxToken, rows: Array.from({ length: CAMPAIGN_EXPORT_BATCH_SIZE }, () => row) },
    };
    expect(new TextEncoder().encode(JSON.stringify(request)).length).toBeLessThan(64 * 1024);
  });

  it("ignores capture dates after submission, outside the window or invalid", () => {
    const now = Date.parse("2026-12-03T10:00:00.000Z");
    for (const capturedAt of ["2026-12-03T10:00:00.001Z", "2026-03-03T10:00:00.000Z", "2026-11-31T10:00:00.000Z"]) {
      expect(parseEnrollmentAttribution({ ...valid, capturedAt }, valid.classId, now)).toEqual(valid);
    }
    const capturedAt = "2026-12-02T12:00:00.000Z";
    expect(parseEnrollmentAttribution({ ...valid, capturedAt }, valid.classId, now)).toEqual({ ...valid, capturedAt });
  });
});
