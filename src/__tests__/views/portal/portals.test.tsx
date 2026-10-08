import { describe, expect, it } from "vitest";

import { render, screen } from "@/__tests__/utils";
import type { InstructorPortalData, StudentPortalData } from "@/lib/supabase/portal-data";
import { InstructorPortal } from "@/views/portal/InstructorPortal";
import { StudentPortal } from "@/views/portal/StudentPortal";

const studentData: StudentPortalData = {
  profile: {
    id: "student-own",
    name: "Pessoa Aluna",
    email: "aluna@example.test",
    phone: null,
    organization: null,
    jobTitle: null
  },
  enrollments: [
    {
      id: "enrollment-own",
      status: "Confirmada",
      createdAt: "2026-10-01T12:00:00.000Z",
      class: {
        id: "class-own",
        startDate: "2026-11-10T12:00:00.000Z",
        endDate: null,
        time: null,
        location: "Online",
        modality: "Ao vivo online",
        status: "Inscrições abertas",
        course: { id: "course-own", title: "Curso autorizado", slug: "curso-autorizado" }
      }
    }
  ]
};

const instructorData: InstructorPortalData = {
  profile: {
    id: "instructor-own",
    name: "Pessoa Instrutora",
    email: "instrutora@example.test",
    phone: null,
    specialty: null,
    bio: null
  },
  classes: [
    {
      id: "class-with-student",
      startDate: "2026-11-10T12:00:00.000Z",
      endDate: null,
      time: null,
      location: "Online",
      modality: "Ao vivo online",
      status: "Inscrições abertas",
      filledSeats: 1,
      totalSeats: 20,
      course: { id: "course-own", title: "Curso atribuído", slug: "curso-atribuido" },
      students: [
        {
          enrollmentId: "enrollment-associated",
          name: "Aluno associado",
          email: "associado@example.test",
          organization: null,
          status: "Confirmada"
        }
      ]
    },
    {
      id: "class-empty",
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

describe("portais autenticados", () => {
  it("renderiza somente status de inscrição e âncoras únicas no portal do aluno", () => {
    const { container } = render(<StudentPortal state={{ status: "ready", data: studentData }} />);

    expect(screen.getByRole("heading", { level: 1, name: "Portal do aluno" })).toBeInTheDocument();
    expect(screen.getByText("Curso autorizado")).toBeInTheDocument();
    expect(screen.getByText("Confirmada")).toBeInTheDocument();
    expect(screen.queryByText(/certificado|pagamento|material|progresso/i)).not.toBeInTheDocument();
    expect(container.querySelectorAll("#perfil")).toHaveLength(1);
    expect(container.querySelectorAll("#inscricoes")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Tabela de inscrições do aluno" })).toBeInTheDocument();
  });

  it("distingue vazio de indisponibilidade no portal do aluno", () => {
    const { rerender } = render(
      <StudentPortal state={{ status: "ready", data: { ...studentData, enrollments: [] } }} />
    );
    expect(screen.getByText("Nenhuma inscrição encontrada")).toBeInTheDocument();

    rerender(<StudentPortal state={{ status: "unavailable" }} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Portal do aluno indisponível");
    expect(screen.getByRole("link", { name: "Tentar novamente" })).toHaveAttribute("href", "/aluno");
  });

  it("mantém âncoras únicas e estado vazio por turma no portal do instrutor", () => {
    const { container } = render(<InstructorPortal state={{ status: "ready", data: instructorData }} />);

    expect(screen.getByRole("heading", { level: 1, name: "Portal do instrutor" })).toBeInTheDocument();
    expect(screen.getByText("Aluno associado")).toBeInTheDocument();
    expect(screen.getByText("Nenhum aluno vinculado a esta turma.")).toBeInTheDocument();
    expect(container.querySelectorAll("#turmas")).toHaveLength(1);
    expect(container.querySelectorAll("#alunos")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Alunos de Curso atribuído" })).toBeInTheDocument();
    expect(screen.queryByText(/presença|notas|mensagens|editar/i)).not.toBeInTheDocument();
  });

  it("apresenta indisponibilidade recuperável no portal do instrutor", () => {
    render(<InstructorPortal state={{ status: "unavailable" }} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Portal do instrutor indisponível");
    expect(screen.getByRole("link", { name: "Tentar novamente" })).toHaveAttribute("href", "/instrutor");
  });

  it("distingue sessão expirada de indisponibilidade", () => {
    const { rerender } = render(<StudentPortal state={{ status: "session-expired" }} />);
    expect(screen.getByRole("link", { name: "Entrar novamente" })).toHaveAttribute(
      "href",
      "/login?status=required&next=/aluno"
    );

    rerender(<InstructorPortal state={{ status: "session-expired" }} />);
    expect(screen.getByRole("link", { name: "Entrar novamente" })).toHaveAttribute(
      "href",
      "/login?status=required&next=/instrutor"
    );
  });
});
