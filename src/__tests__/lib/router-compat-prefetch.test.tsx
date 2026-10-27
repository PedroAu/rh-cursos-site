import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Link, NavLink } from "@/lib/router-compat";

const mocks = vi.hoisted(() => ({
  pathname: "/"
}));

vi.mock("next/link", () => ({
  default: ({ href, prefetch, children, ...props }: React.ComponentProps<"a"> & { href: string; prefetch?: boolean }) => (
    <a href={href} data-prefetch={String(prefetch)} {...props}>
      {children}
    </a>
  )
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
  useParams: () => ({}),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams()
}));

describe("router-compat prefetch", () => {
  beforeEach(() => {
    mocks.pathname = "/";
  });

  it("mantém prefetch nas páginas públicas", () => {
    render(<Link to="/cursos">Cursos</Link>);

    expect(screen.getByRole("link", { name: "Cursos" })).toHaveAttribute("data-prefetch", "true");
  });

  it.each(["/admin", "/admin/cursos", "/aluno", "/instrutor/turmas"])(
    "desabilita prefetch quando o link é renderizado em %s",
    (pathname) => {
      mocks.pathname = pathname;
      render(<Link to="/">Ver site</Link>);

      expect(screen.getByRole("link", { name: "Ver site" })).toHaveAttribute("data-prefetch", "false");
    }
  );

  it("aplica o mesmo contrato ao NavLink", () => {
    mocks.pathname = "/admin";
    render(<NavLink to="/admin/cursos">Cursos</NavLink>);

    expect(screen.getByRole("link", { name: "Cursos" })).toHaveAttribute("data-prefetch", "false");
  });
});
