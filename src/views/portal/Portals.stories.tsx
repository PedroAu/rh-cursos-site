import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { DashboardShell } from "@/features/admin-shell/dashboard-shell";
import { AppStoreProvider } from "@/lib/app-store";
import { SessionStoreContext, useSessionStore } from "@/lib/contexts/session-context";
import type { InstructorPortalData, StudentPortalData } from "@/lib/supabase/portal-data";
import { InstructorPortal } from "./InstructorPortal";
import { StudentPortal } from "./StudentPortal";

const studentData: StudentPortalData = {
  profile: {
    id: "student-fixture",
    name: "Pessoa Aluna",
    email: "aluna@example.test",
    phone: null,
    organization: "Organização de exemplo",
    jobTitle: "Analista"
  },
  enrollments: [
    {
      id: "enrollment-fixture",
      status: "Confirmada",
      createdAt: "2026-10-01T12:00:00.000Z",
      class: {
        id: "class-fixture",
        startDate: "2026-11-10T12:00:00.000Z",
        endDate: null,
        time: "09:00 às 18:00",
        location: "Sala virtual",
        modality: "Ao vivo online",
        status: "Inscrições abertas",
        course: { id: "course-fixture", title: "Curso de exemplo", slug: "curso-exemplo" }
      }
    }
  ]
};

const instructorData: InstructorPortalData = {
  profile: {
    id: "instructor-fixture",
    name: "Pessoa Instrutora",
    email: "instrutora@example.test",
    phone: null,
    specialty: "Área de exemplo",
    bio: null
  },
  classes: [
    {
      id: "class-fixture",
      startDate: "2026-11-10T12:00:00.000Z",
      endDate: null,
      time: "09:00 às 18:00",
      location: "Sala virtual",
      modality: "Ao vivo online",
      status: "Inscrições abertas",
      filledSeats: 1,
      totalSeats: 20,
      course: { id: "course-fixture", title: "Curso de exemplo", slug: "curso-exemplo" },
      students: [
        {
          enrollmentId: "enrollment-fixture",
          name: "Pessoa associada",
          email: "associada@example.test",
          organization: "Organização de exemplo",
          status: "Confirmada"
        }
      ]
    },
    {
      id: "class-empty-fixture",
      startDate: "2026-12-10T12:00:00.000Z",
      endDate: null,
      time: null,
      location: null,
      modality: "Presencial",
      status: "Em breve",
      filledSeats: 0,
      totalSeats: 20,
      course: { id: "course-empty", title: "Turma sem alunos", slug: "turma-sem-alunos" },
      students: []
    }
  ]
};

/** Display identity only: never authenticates or starts AppStore session effects. */
function SyntheticIdentity({ kind, children }: { kind: "student" | "instructor"; children: ReactNode }) {
  const session = useSessionStore();
  const profile = kind === "student" ? studentData.profile : instructorData.profile;
  return <SessionStoreContext.Provider value={{ ...session, currentSession: { role: kind, name: profile.name, email: profile.email || "pessoa@example.test" } }}>{children}</SessionStoreContext.Provider>;
}

function PortalFixture({ kind, status = "ready", empty = false }: { kind: "student" | "instructor"; status?: "ready" | "session-expired" | "unavailable"; empty?: boolean }) {
  return (
    <AppStoreProvider bootstrapPublicData={false} initialData={{ courses: [], classes: [], students: [], instructors: [], leads: [], enrollments: [], blogPosts: [], testimonials: [], trainingPaths: [] }}>
      <SyntheticIdentity kind={kind}><DashboardShell role={kind}>
        {kind === "student" ? (
          <StudentPortal state={status === "ready" ? { status, data: { ...studentData, enrollments: empty ? [] : studentData.enrollments } } : { status }} />
        ) : (
          <InstructorPortal state={status === "ready" ? { status, data: { ...instructorData, classes: empty ? [] : instructorData.classes } } : { status }} />
        )}
      </DashboardShell></SyntheticIdentity>
    </AppStoreProvider>
  );
}

const meta = {
  title: "Portal/Authenticated",
  component: PortalFixture,
  parameters: { layout: "fullscreen", nextjs: { appDirectory: true, navigation: { pathname: "/aluno" } } },
  args: { kind: "student" }
} satisfies Meta<typeof PortalFixture>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Student: Story = {};
export const Instructor: Story = { args: { kind: "instructor" }, parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/instrutor" } } } };

export const StudentEmpty: Story = { args: { kind: "student", empty: true } };
export const InstructorEmpty: Story = { parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/instrutor" } } }, args: { kind: "instructor", empty: true } };
export const StudentUnavailable: Story = { args: { kind: "student", status: "unavailable" } };
export const InstructorUnavailable: Story = { parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/instrutor" } } }, args: { kind: "instructor", status: "unavailable" } };
export const StudentExpired: Story = { args: { kind: "student", status: "session-expired" } };
export const InstructorExpired: Story = { parameters: { nextjs: { appDirectory: true, navigation: { pathname: "/instrutor" } } }, args: { kind: "instructor", status: "session-expired" } };
