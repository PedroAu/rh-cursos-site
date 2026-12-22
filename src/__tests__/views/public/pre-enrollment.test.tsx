import { beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { fireEvent, render, screen, waitFor } from "@/__tests__/utils";
import { CourseCheckoutPage } from "@/views/public/CourseCheckout";

const mocks = vi.hoisted(() => ({
  search: "classId=class-1",
  createEnrollment: vi.fn(),
  fetchClasses: vi.fn(),
  navigate: vi.fn(),
  setSearchParams: vi.fn(),
  toastError: vi.fn(),
}));

const course = {
  id: "course-1",
  slug: "curso-teste",
  title: "Curso Teste",
  price: 1290,
  nextClassId: "class-1",
};

const trainingClass = {
  id: "class-1",
  courseId: "course-1",
  startDate: "2099-09-01",
  endDate: "2099-09-01",
  time: "09:00 às 17:00",
  modality: "Ao vivo online",
  location: "Online",
  instructorId: "instructor-1",
  totalSeats: 20,
  filledSeats: 5,
  availableSeats: 15,
  status: "Inscrições abertas",
  price: 1290,
  notes: "",
};

vi.mock("sonner", () => ({
  toast: { error: mocks.toastError },
}));

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => mocks.navigate,
  useParams: () => ({ slug: "curso-teste" }),
  useSearchParams: () => [new URLSearchParams(mocks.search), mocks.setSearchParams],
}));

vi.mock("@/lib/app-store", () => ({
  useAppStore: () => ({
    courses: [course],
    classes: [trainingClass],
    createEnrollment: mocks.createEnrollment,
  }),
}));

vi.mock("@/lib/supabase/rh-cursos-api", () => ({
  fetchPublicClassesFromSupabase: () => mocks.fetchClasses(),
}));

function fillValidPersonForm() {
  fireEvent.change(screen.getByLabelText(/nome completo/i), {
    target: { value: "Maria Oliveira" },
  });
  fireEvent.change(screen.getByLabelText(/^cpf/i), { target: { value: "12345678910" } });
  fireEvent.change(screen.getByLabelText(/telefone/i), { target: { value: "61999998888" } });
  fireEvent.change(screen.getByLabelText(/e-mail/i), {
    target: { value: "maria@example.com" },
  });
  fireEvent.click(
    screen.getByLabelText("Autorizo o uso dos dados e o contato sobre esta pré-inscrição"),
  );
}

describe("CourseCheckoutPage as pre-enrollment", () => {
  beforeEach(() => {
    mocks.search = "classId=class-1";
    mocks.createEnrollment.mockReset();
    mocks.fetchClasses.mockReset().mockResolvedValue([trainingClass]);
    mocks.navigate.mockReset();
    mocks.setSearchParams.mockReset();
    mocks.toastError.mockReset();
    window.sessionStorage.clear();
  });

  it("renders no financial controls or purchase claims", () => {
    render(<CourseCheckoutPage />);

    expect(screen.getByRole("heading", { name: "Enviar pré-inscrição" })).toBeInTheDocument();
    expect(screen.getByText("valor de referência")).toBeInTheDocument();
    expect(screen.queryByLabelText(/número do cartão/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/cvv/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/forma de pagamento/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/finalizar compra/i)).not.toBeInTheDocument();
  });

  it("uses the course price when the selected class price is zero", async () => {
    const originalClassPrice = trainingClass.price;
    trainingClass.price = 0;

    try {
      render(<CourseCheckoutPage />);
      expect(await screen.findByText(/R\$\s*1\.290,00/)).toBeInTheDocument();
      expect(screen.queryByText(/R\$\s*0,00/)).not.toBeInTheDocument();
    } finally {
      trainingClass.price = originalClassPrice;
    }
  });

  it("shows Sob consulta when neither class nor course has a positive price", async () => {
    const originalClassPrice = trainingClass.price;
    const originalCoursePrice = course.price;
    trainingClass.price = 0;
    course.price = 0;

    try {
      render(<CourseCheckoutPage />);
      expect(await screen.findByText("Sob consulta")).toBeInTheDocument();
      expect(screen.queryByText(/R\$\s*0,00/)).not.toBeInTheDocument();
    } finally {
      trainingClass.price = originalClassPrice;
      course.price = originalCoursePrice;
    }
  });

  it("waits for the security check, sends its token and asks for a new one after a failure", async () => {
    let solve: (token: string) => void = () => {};
    const reset = vi.fn();
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    window.turnstile = {
      render: (_container, options) => {
        solve = options.callback as (token: string) => void;
        return "widget-1";
      },
      reset,
      remove: vi.fn(),
    };
    mocks.createEnrollment.mockRejectedValue(new Error("Falha simulada"));

    try {
      render(<CourseCheckoutPage />);
      fillValidPersonForm();
      fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

      expect(await screen.findByText(/aguarde a verificação de segurança/i)).toBeInTheDocument();
      expect(mocks.createEnrollment).not.toHaveBeenCalled();

      act(() => solve("token-1"));
      fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

      await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledTimes(1));
      expect(mocks.createEnrollment.mock.calls[0]?.[1]).toBe("token-1");
      await waitFor(() => expect(reset).toHaveBeenCalledWith("widget-1"));
    } finally {
      vi.unstubAllEnvs();
      delete window.turnstile;
    }
  });

  it("submits a minimal payload and navigates with only the canonical receipt", async () => {
    mocks.createEnrollment.mockResolvedValue({
      enrollmentId: "receipt-public-1",
      classId: "class-1",
    });

    render(<CourseCheckoutPage />);
    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledTimes(1));
    const payload = mocks.createEnrollment.mock.calls[0]?.[0];
    expect(payload).toEqual({
      studentName: "Maria Oliveira",
      email: "maria@example.com",
      phone: "(61) 99999-8888",
      cpf: "123.456.789-10",
      organization: "",
      jobTitle: "",
      enrollmentType: "Pessoa física",
      courseId: "course-1",
      classId: "class-1",
      notes: "Pré-inscrição enviada pela rota pública.",
    });
    expect(payload).not.toHaveProperty("paymentMethod");
    expect(mocks.navigate).toHaveBeenCalledWith("/inscricao-confirmada", {
      state: {
        enrollmentId: "receipt-public-1",
        courseId: "course-1",
        classId: "class-1",
      },
    });
    expect(JSON.parse(window.sessionStorage.getItem("__latest_pre_enrollment_receipt__") ?? "null"))
      .toEqual({ enrollmentId: "receipt-public-1", courseId: "course-1", classId: "class-1" });
  });

  it("includes the tracked origin in the pre-enrollment payload", async () => {
    mocks.search += "&utm_campaign=D2026-05&utm_source=linkedin&utm_medium=organic_social&utm_content=linkedin-01";
    mocks.createEnrollment.mockResolvedValue({ enrollmentId: "receipt-public-1", classId: "class-1" });

    render(<CourseCheckoutPage />);
    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledOnce());
    expect(mocks.createEnrollment.mock.calls[0]?.[0]).toMatchObject({
      classId: "class-1",
      attribution: {
        classId: "class-1",
        utm_campaign: "D2026-05",
        utm_source: "linkedin",
        utm_medium: "organic_social",
        utm_content: "linkedin-01",
        capturedAt: expect.any(String),
      },
    });
  });

  it("submits an organization request without collecting or discarding CNPJ", async () => {
    const user = userEvent.setup();
    mocks.createEnrollment.mockResolvedValue({
      enrollmentId: "receipt-company-1",
      classId: "class-1",
    });

    render(<CourseCheckoutPage />);
    const companyButton = screen.getByRole("button", { name: "Empresa" });
    await user.click(companyButton);
    expect(companyButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(await screen.findByLabelText(/^Organização/), {
      target: { value: "Empresa Teste" },
    });
    fireEvent.change(screen.getByLabelText(/^Nome do responsável/), {
      target: { value: "Ana Responsável" },
    });
    fireEvent.change(screen.getByLabelText(/^CPF do responsável/), {
      target: { value: "12345678910" },
    });
    fireEvent.change(screen.getByLabelText(/^Telefone/), {
      target: { value: "61999998888" },
    });
    fireEvent.change(screen.getByLabelText(/^E-mail/), {
      target: { value: "ana@empresa.test" },
    });
    fireEvent.click(
      screen.getByLabelText("Autorizo o uso dos dados e o contato sobre esta pré-inscrição"),
    );
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledOnce());
    expect(mocks.createEnrollment.mock.calls[0]?.[0]).toMatchObject({
      studentName: "Ana Responsável",
      organization: "Empresa Teste",
      enrollmentType: "Empresa",
    });
    expect(mocks.createEnrollment.mock.calls[0]?.[0]).not.toHaveProperty("cnpj");
    expect(screen.queryByLabelText("CNPJ")).not.toBeInTheDocument();
  });

  it("does not submit hidden organization data after switching to a person", async () => {
    const user = userEvent.setup();
    mocks.createEnrollment.mockResolvedValue({
      enrollmentId: "receipt-person-after-company",
      classId: "class-1",
    });

    render(<CourseCheckoutPage />);
    const companyButton = screen.getByRole("button", { name: "Empresa" });
    await user.click(companyButton);
    expect(companyButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(await screen.findByLabelText(/^Organização/), {
      target: { value: "Organização Oculta" },
    });
    await user.click(screen.getByRole("button", { name: "Pessoa física" }));
    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledOnce());
    expect(mocks.createEnrollment.mock.calls[0]?.[0]).toMatchObject({
      organization: "",
      enrollmentType: "Pessoa física",
    });
  });

  it("preserves all entered values when persistence fails", async () => {
    mocks.createEnrollment.mockRejectedValue(new Error("Serviço temporariamente indisponível."));

    render(<CourseCheckoutPage />);
    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Serviço temporariamente indisponível.",
    );
    expect(screen.getByLabelText(/nome completo/i)).toHaveValue("Maria Oliveira");
    expect(screen.getByLabelText(/^cpf/i)).toHaveValue("123.456.789-10");
    expect(screen.getByLabelText(/telefone/i)).toHaveValue("(61) 99999-8888");
    expect(screen.getByLabelText(/e-mail/i)).toHaveValue("maria@example.com");
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(mocks.toastError).toHaveBeenCalledOnce();
  });

  it("keeps the form and refuses to substitute another class when the selected class closes", async () => {
    const alternateClass = { ...trainingClass, id: "class-2" };
    mocks.fetchClasses
      .mockReset()
      .mockResolvedValueOnce([trainingClass, alternateClass])
      .mockResolvedValueOnce([
        { ...trainingClass, status: "Encerrada", availableSeats: 0 },
        alternateClass,
      ]);

    render(<CourseCheckoutPage />);
    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A turma selecionada não está mais disponível. Escolha outra turma.",
    );
    expect(mocks.createEnrollment).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/nome completo/i)).toHaveValue("Maria Oliveira");
  });

  it("requires a new explicit choice when the URL class is stale and another class remains open", async () => {
    const alternateClass = {
      ...trainingClass,
      id: "class-2",
      startDate: "2099-10-01",
      endDate: "2099-10-01",
    };
    mocks.fetchClasses.mockReset().mockResolvedValue([
      { ...trainingClass, status: "Encerrada", availableSeats: 0 },
      alternateClass,
    ]);
    mocks.createEnrollment.mockResolvedValue({
      enrollmentId: "receipt-class-2",
      classId: "class-2",
    });

    render(<CourseCheckoutPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A turma selecionada não está mais disponível. Escolha outra turma.",
    );

    fillValidPersonForm();
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));
    expect(mocks.createEnrollment).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("radio", { name: /out\. de 2099/i }));
    fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

    await waitFor(() => expect(mocks.createEnrollment).toHaveBeenCalledOnce());
    expect(mocks.createEnrollment.mock.calls[0]?.[0]).toMatchObject({ classId: "class-2" });
  });

  it("navigates with the canonical receipt when session storage is blocked", async () => {
    mocks.createEnrollment.mockResolvedValue({
      enrollmentId: "receipt-storage-blocked",
      classId: "class-1",
    });
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage blocked", "SecurityError");
    });

    try {
      render(<CourseCheckoutPage />);
      fillValidPersonForm();
      fireEvent.click(screen.getByRole("button", { name: /enviar pré-inscrição/i }));

      await waitFor(() =>
        expect(mocks.navigate).toHaveBeenCalledWith("/inscricao-confirmada", {
          state: {
            enrollmentId: "receipt-storage-blocked",
            courseId: "course-1",
            classId: "class-1",
          },
        }),
      );
      expect(mocks.toastError).not.toHaveBeenCalled();
    } finally {
      setItem.mockRestore();
    }
  });
});
