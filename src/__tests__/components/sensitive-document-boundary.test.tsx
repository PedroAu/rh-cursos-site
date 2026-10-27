import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SENSITIVE_DOCUMENT_RELOAD_KEY,
  SensitiveDocumentBoundary,
} from "@/components/security/sensitive-document-boundary";

describe("SensitiveDocumentBoundary", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([
      { name: window.location.href } as PerformanceNavigationTiming,
    ]);
  });

  afterEach(() => {
    document.querySelectorAll("script[data-sensitive-boundary-test]").forEach((script) => script.remove());
    vi.restoreAllMocks();
  });

  it("renders children and clears the reload guard for a trusted document", async () => {
    window.sessionStorage.setItem(SENSITIVE_DOCUMENT_RELOAD_KEY, "1");
    const script = document.createElement("script");
    script.dataset.sensitiveBoundaryTest = "true";
    script.nonce = "trusted-nonce";
    document.head.append(script);

    render(
      <SensitiveDocumentBoundary nonce="trusted-nonce">
        <p>Conteúdo protegido</p>
      </SensitiveDocumentBoundary>,
    );

    expect(await screen.findByText("Conteúdo protegido")).toBeInTheDocument();
    expect(window.sessionStorage.getItem(SENSITIVE_DOCUMENT_RELOAD_KEY)).toBeNull();
  });

  it("stops an automatic reload loop and exposes an accessible warning", async () => {
    window.sessionStorage.setItem(SENSITIVE_DOCUMENT_RELOAD_KEY, "1");

    render(
      <SensitiveDocumentBoundary nonce="missing-nonce">
        <p>Conteúdo protegido</p>
      </SensitiveDocumentBoundary>,
    );

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
  });
});
