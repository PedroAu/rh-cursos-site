import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactNode } from "react";

import { PublicLayout } from "@/features/public-shell/public-layout";
import { AppStoreProvider, type AppStoreInitialData } from "@/lib/app-store";
import { AdminStoreContext, useAdminStore } from "@/lib/contexts/admin-context";
import { StudentStoreContext, useStudentStore } from "@/lib/contexts/student-context";
import { createAdminStoreFixture } from "../../../tests/fixtures/admin-store";
import { CoursesPage } from "./Courses";
import { AgendaPage } from "./Agenda";
import { CourseDetailPage } from "./CourseDetail";
import { InCompanyPage } from "./InCompany";
import { ContactPage } from "./Contact";
import { AboutPage } from "./About";
import { BlogPage } from "./Blog";
import { BlogPostPage } from "./BlogPost";
import { LoginPage } from "./Login";
import { PasswordRecoveryPage } from "./PasswordRecovery";
import { CourseCheckoutPage } from "./CourseCheckout";
import { EnrollmentSuccessPage } from "./EnrollmentSuccess";

type Surface = "courses" | "agenda" | "detail" | "in-company" | "contact" | "about" | "blog" | "post" | "login" | "recovery" | "checkout" | "confirmation";

function PreviewWriteFailure({ children }: { children: ReactNode }) {
  const admin = useAdminStore();
  const student = useStudentStore();
  const fail = async (): Promise<never> => { throw new Error("Falha sintética de envio. Tente novamente."); };
  return <AdminStoreContext.Provider value={{ ...admin, createLead: fail }}><StudentStoreContext.Provider value={{ ...student, createEnrollment: fail }}>{children}</StudentStoreContext.Provider></AdminStoreContext.Provider>;
}

/** Only synthetic Storybook data. Providers cannot send leads or enrollments. */
function PublicIntegratedFixture({ surface = "courses", empty = false, unavailable = false }: { surface?: Surface; empty?: boolean; unavailable?: boolean }) {
  useState(() => {
    if (typeof window !== "undefined" && surface === "post") window.history.replaceState(null, "", "/blog/checklist-esocial" + window.location.search);
    if (typeof window !== "undefined" && surface === "confirmation") {
      if (empty) window.sessionStorage.removeItem("__router_compat_navigation_state__");
      else window.sessionStorage.setItem("__router_compat_navigation_state__", JSON.stringify({ to: "/inscricao-confirmada", state: { enrollmentId: "enrollment-synthetic", courseId: "course-esocial", classId: "class-esocial-jul" } }));
    }
    return null;
  });
  const fixture = createAdminStoreFixture();
  const image = "/images/courses/departamento-pessoal-esocial.jpg";
  const data: AppStoreInitialData = {
    ...fixture,
    courses: empty ? [] : fixture.courses.map((course) => ({ ...course, image })),
    classes: empty ? [] : fixture.classes.map((trainingClass) => ({ ...trainingClass, startDate: "2027-11-10T09:00:00.000Z", endDate: "2027-11-11T18:00:00.000Z" })),
    blogPosts: empty ? [] : fixture.blogPosts.map((post) => ({ ...post, image, author: "Equipe RH Cursos" })),
    instructors: fixture.instructors.map((instructor) => ({ ...instructor, avatar: image, photoUrl: image }))
  };
  return <AppStoreProvider initialData={data} bootstrapPublicData={false}><PreviewWriteFailure><PublicLayout>
    {surface === "courses" ? <CoursesPage /> : null}
    {surface === "agenda" ? <AgendaPage /> : null}
    {surface === "detail" ? <CourseDetailPage initialQuerySlug="esocial-pratico" /> : null}
    {surface === "in-company" ? <InCompanyPage /> : null}
    {surface === "contact" ? <ContactPage /> : null}
    {surface === "about" ? <AboutPage /> : null}
    {surface === "blog" ? <BlogPage availability={unavailable ? "unavailable" : "available"} /> : null}
    {surface === "post" ? <BlogPostPage /> : null}
    {surface === "login" ? <LoginPage /> : null}
    {surface === "recovery" ? <PasswordRecoveryPage /> : null}
    {surface === "checkout" ? <CourseCheckoutPage /> : null}
    {surface === "confirmation" ? <EnrollmentSuccessPage /> : null}
  </PublicLayout></PreviewWriteFailure></AppStoreProvider>;
}

const meta = { title: "Public/RH UI v3", component: PublicIntegratedFixture, parameters: { layout: "fullscreen", nextjs: { appDirectory: true, navigation: { pathname: "/cursos" } } }, args: { surface: "courses", empty: false, unavailable: false } } satisfies Meta<typeof PublicIntegratedFixture>;
export default meta;
type Story = StoryObj<typeof meta>;
const navigation = (pathname: string, extra: object = {}) => ({ nextjs: { appDirectory: true, navigation: { pathname, ...extra } } });
export const Courses: Story = {};
export const CoursesEmpty: Story = { args: { empty: true } };
export const Agenda: Story = { args: { surface: "agenda" }, parameters: navigation("/agenda") };
export const AgendaEmpty: Story = { args: { surface: "agenda", empty: true }, parameters: navigation("/agenda") };
export const Detail: Story = { args: { surface: "detail" }, parameters: navigation("/cursos/esocial-pratico", { segments: [["slug", "esocial-pratico"]] }) };
export const DetailEmpty: Story = { args: { surface: "detail", empty: true }, parameters: navigation("/cursos/esocial-pratico") };
export const InCompany: Story = { args: { surface: "in-company" }, parameters: navigation("/in-company") };
export const Contact: Story = { args: { surface: "contact" }, parameters: navigation("/contato") };
export const About: Story = { args: { surface: "about" }, parameters: navigation("/sobre") };
export const Blog: Story = { args: { surface: "blog" }, parameters: navigation("/blog") };
export const BlogEmpty: Story = { args: { surface: "blog", empty: true }, parameters: navigation("/blog") };
export const BlogUnavailable: Story = { args: { surface: "blog", unavailable: true }, parameters: navigation("/blog") };
export const Post: Story = { args: { surface: "post" }, parameters: navigation("/blog/checklist-esocial", { segments: [["slug", "checklist-esocial"]] }) };
export const PostEmpty: Story = { args: { surface: "post", empty: true }, parameters: navigation("/blog/checklist-esocial", { segments: [["slug", "checklist-esocial"]] }) };
export const Login: Story = { args: { surface: "login" }, parameters: navigation("/login", { query: { role: "student" } }) };
export const Recovery: Story = { args: { surface: "recovery" }, parameters: navigation("/recuperar-senha") };
export const PasswordUpdate: Story = { args: { surface: "recovery" }, parameters: navigation("/recuperar-senha", { query: { mode: "update" } }) };
export const Checkout: Story = { args: { surface: "checkout" }, parameters: navigation("/cursos/esocial-pratico/inscricao", { segments: [["slug", "esocial-pratico"]], query: { classId: "class-esocial-jul" } }) };
export const CheckoutEmpty: Story = { args: { surface: "checkout", empty: true }, parameters: navigation("/cursos/esocial-pratico/inscricao", { segments: [["slug", "esocial-pratico"]] }) };
export const Confirmation: Story = { args: { surface: "confirmation" }, parameters: navigation("/inscricao-confirmada") };
export const ConfirmationEmpty: Story = { args: { surface: "confirmation", empty: true }, parameters: navigation("/inscricao-confirmada") };
