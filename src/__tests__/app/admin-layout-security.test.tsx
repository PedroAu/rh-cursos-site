import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  fetchAdminCatalog: vi.fn(),
  fetchAdminBlog: vi.fn(),
  fetchPublicCatalog: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/server-session", () => ({ getServerSession: mocks.getServerSession }));
vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchAdminCatalogFromSupabaseServer: mocks.fetchAdminCatalog,
  fetchAdminBlogPostsFromSupabaseServer: mocks.fetchAdminBlog,
  fetchPublicCatalogFromSupabaseServer: mocks.fetchPublicCatalog,
}));
vi.mock("@/components/next-page-shell", () => ({
  DashboardPageShell: ({ children }: { children: React.ReactNode }) => children,
}));

describe("AdminLayout security boundary", () => {
  beforeEach(() => {
    vi.resetModules();
    mocks.getServerSession.mockReset();
    mocks.redirect.mockClear();
    mocks.fetchAdminCatalog.mockReset();
    mocks.fetchAdminBlog.mockReset();
    mocks.fetchPublicCatalog.mockReset();
  });

  it("requests an admin session guarded by fresh role and MFA assurance", async () => {
    mocks.getServerSession.mockResolvedValue(null);
    const { default: AdminLayout } = await import("../../../app/admin/layout");

    await expect(AdminLayout({ children: <div>private</div> })).rejects.toThrow(
      "REDIRECT:/login?status=required&next=/admin",
    );
    expect(mocks.getServerSession).toHaveBeenCalledWith("admin");
    expect(mocks.fetchAdminCatalog).not.toHaveBeenCalled();
    expect(mocks.fetchAdminBlog).not.toHaveBeenCalled();
  });
});
