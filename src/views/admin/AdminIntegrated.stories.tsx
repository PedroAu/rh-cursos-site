import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";

import { DashboardShell } from "@/features/admin-shell/dashboard-shell";
import { AdminDashboardPage } from "@/features/admin/dashboard/admin-dashboard-page";
import { AdminBlogPage } from "@/features/admin/blog/admin-blog-page";
import { AdminBlogEditor } from "@/features/admin/blog/admin-blog-editor";
import { AdminPagesPage } from "@/features/admin/pages/admin-pages-page";
import { AdminProcessPage } from "@/features/admin/processo/admin-process-page";
import type { ResourceKey } from "@/lib/admin-resource-configs";
import { AppStoreProvider, type AppStoreInitialData } from "@/lib/app-store";
import { AdminStoreContext, useAdminStore } from "@/lib/contexts/admin-context";
import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { AdminResourcePage } from "./AdminResourcePage";
import { AdminSettingsPage } from "./AdminSettingsPage";

type Surface = "dashboard" | "resource" | "blog" | "editor" | "pages" | "settings" | "process";

function PreviewWriteFailure({ children }: { children: ReactNode }) {
  const store = useAdminStore();
  const failSave = async (): Promise<string> => { throw new Error("Falha sintética de salvamento. Tente novamente."); };
  return <AdminStoreContext.Provider value={{ ...store, saveBlogDraft: failSave, saveBlogContent: failSave }}>{children}</AdminStoreContext.Provider>;
}

/** Synthetic data is confined to Storybook. No authenticated session or bootstrap is created. */
function AdminIntegratedFixture({
  surface = "dashboard",
  resource = "courses",
  empty = false
}: { surface?: Surface; resource?: ResourceKey; empty?: boolean }) {
  const fixture = createAdminStoreFixture();
  const data: AppStoreInitialData = {
    ...fixture,
    leads: fixture.leads.map((lead) => ({ ...lead, createdAt: new Date().toISOString() })),
    enrollments: fixture.enrollments.map((enrollment) => ({ ...enrollment, createdAt: new Date().toISOString() })),
    classes: fixture.classes.map((trainingClass) => ({
      ...trainingClass,
      startDate: "2027-11-10T12:00:00.000Z",
      endDate: "2027-11-11T18:00:00.000Z"
    }))
  };
  if (empty) {
    for (const key of Object.keys(data) as Array<keyof AppStoreInitialData>) {
      if (Array.isArray(data[key])) Object.assign(data, { [key]: [] });
    }
  }

  return (
    <AppStoreProvider initialData={data} bootstrapPublicData={false}>
      <DashboardShell role="admin">
        {surface === "dashboard" ? <AdminDashboardPage /> : null}
        {surface === "resource" ? <AdminResourcePage resource={resource} /> : null}
        {surface === "blog" ? <AdminBlogPage /> : null}
        {surface === "editor" ? <PreviewWriteFailure><AdminBlogEditor initialPost={empty ? undefined : fixture.blogPosts[0]} /></PreviewWriteFailure> : null}
        {surface === "pages" ? <AdminPagesPage /> : null}
        {surface === "settings" ? <AdminSettingsPage /> : null}
        {surface === "process" ? <AdminProcessPage /> : null}
      </DashboardShell>
    </AppStoreProvider>
  );
}

const meta = {
  title: "Admin/RH UI v3",
  component: AdminIntegratedFixture,
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/admin" } }
  },
  args: { surface: "dashboard", resource: "courses", empty: false }
} satisfies Meta<typeof AdminIntegratedFixture>;

export default meta;
type Story = StoryObj<typeof meta>;
const navigation = (pathname: string) => ({ nextjs: { appDirectory: true, navigation: { pathname } } });

export const Dashboard: Story = {};
export const DashboardEmpty: Story = { args: { empty: true } };
export const Courses: Story = { args: { surface: "resource", resource: "courses" }, parameters: navigation("/admin/cursos") };
export const Classes: Story = { args: { surface: "resource", resource: "classes" }, parameters: navigation("/admin/turmas") };
export const Students: Story = { args: { surface: "resource", resource: "students" }, parameters: navigation("/admin/alunos") };
export const Instructors: Story = { args: { surface: "resource", resource: "instructors" }, parameters: navigation("/admin/instrutores") };
export const Leads: Story = { args: { surface: "resource", resource: "leads" }, parameters: navigation("/admin/leads") };
export const Enrollments: Story = { args: { surface: "resource", resource: "enrollments" }, parameters: navigation("/admin/matriculas") };
export const ResourceEmpty: Story = { args: { surface: "resource", empty: true }, parameters: navigation("/admin/cursos") };
export const Blog: Story = { args: { surface: "blog" }, parameters: navigation("/admin/blog") };
export const BlogEmpty: Story = { args: { surface: "blog", empty: true }, parameters: navigation("/admin/blog") };
export const BlogEditor: Story = { args: { surface: "editor" }, parameters: navigation("/admin/blog/novo") };
export const Pages: Story = { args: { surface: "pages" }, parameters: navigation("/admin/paginas") };
export const Settings: Story = { args: { surface: "settings" }, parameters: navigation("/admin/configuracoes") };
export const Process: Story = { args: { surface: "process" }, parameters: navigation("/admin/processo") };
