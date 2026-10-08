import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@/__tests__/utils";
import { AboutPage } from "@/views/public/About";

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({ courses: [], trainingPaths: [] })
}));

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>
}));

describe("AboutPage", () => {
  it("usa dados institucionais verificáveis sem prometer métricas ou benefícios", () => {
    render(<AboutPage />);

    expect(screen.getAllByText("08.703.044/0001-90").length).toBeGreaterThan(0);
    expect(screen.queryByText(/redução de custos/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/histórico robusto/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ester e Nilson/i)).not.toBeInTheDocument();
  });
});
