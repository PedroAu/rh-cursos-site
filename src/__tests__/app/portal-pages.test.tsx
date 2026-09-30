import { isValidElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookies: vi.fn(),
  createSupabaseSSRClient: vi.fn(),
  fetchStudentPortalData: vi.fn(),
  fetchInstructorPortalData: vi.fn()
}));

vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("@/lib/supabase/session", () => ({
  createSupabaseSSRClient: mocks.createSupabaseSSRClient
}));
vi.mock("@/lib/supabase/portal-data", () => ({
  fetchStudentPortalData: mocks.fetchStudentPortalData,
  fetchInstructorPortalData: mocks.fetchInstructorPortalData
}));

import StudentPage from "../../../app/aluno/page";
import InstructorPage from "../../../app/instrutor/page";

const cookieValues = [
  { name: "sb-access-token", value: "access" },
  { name: "sb-refresh-token", value: "refresh" }
];

const studentData = {
  profile: {
    id: "student-1",
    name: "Aluno Teste",
    email: "aluno@example.test",
    phone: null,
    organization: null,
    jobTitle: null
  },
  enrollments: []
};

const instructorData = {
  profile: {
    id: "instructor-1",
    name: "Instrutor Teste",
    email: "instrutor@example.test",
    phone: null,
    specialty: null,
    bio: null
  },
  classes: []
};

describe("portal pages use the HttpOnly SSR session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.mockResolvedValue({ getAll: () => cookieValues });
  });

  it("loads student data through the server client and passes only the DTO to the view", async () => {
    const client = { name: "student-ssr-client" };
    mocks.createSupabaseSSRClient.mockReturnValue(client);
    mocks.fetchStudentPortalData.mockResolvedValue(studentData);

    const element = await StudentPage();

    expect(mocks.createSupabaseSSRClient).toHaveBeenCalledOnce();
    const adapter = mocks.createSupabaseSSRClient.mock.calls[0]?.[0];
    expect(adapter.getAll()).toEqual(cookieValues);
    expect(mocks.fetchStudentPortalData).toHaveBeenCalledWith(client);
    expect(isValidElement(element)).toBe(true);
    expect(element.props).toEqual({ initialData: studentData });
  });

  it("loads instructor data through the server client and passes only the DTO to the view", async () => {
    const client = { name: "instructor-ssr-client" };
    mocks.createSupabaseSSRClient.mockReturnValue(client);
    mocks.fetchInstructorPortalData.mockResolvedValue(instructorData);

    const element = await InstructorPage();

    expect(mocks.createSupabaseSSRClient).toHaveBeenCalledOnce();
    const adapter = mocks.createSupabaseSSRClient.mock.calls[0]?.[0];
    expect(adapter.getAll()).toEqual(cookieValues);
    expect(mocks.fetchInstructorPortalData).toHaveBeenCalledWith(client);
    expect(isValidElement(element)).toBe(true);
    expect(element.props).toEqual({ initialData: instructorData });
  });

  it("fails closed with a sanitized portal error when the SSR query fails", async () => {
    mocks.createSupabaseSSRClient.mockReturnValue({ name: "ssr-client" });
    mocks.fetchStudentPortalData.mockRejectedValue(new Error("database detail that must stay server-side"));

    const element = await StudentPage();

    expect(isValidElement(element)).toBe(true);
    expect(element.props).toEqual({ initialError: "Não foi possível carregar o portal do aluno." });
  });

  it("does not query portal data when Supabase SSR is not configured", async () => {
    mocks.createSupabaseSSRClient.mockReturnValue(null);

    const element = await InstructorPage();

    expect(mocks.fetchInstructorPortalData).not.toHaveBeenCalled();
    expect(isValidElement(element)).toBe(true);
    expect(element.props).toEqual({
      initialError: "Supabase não configurado para carregar o portal do instrutor."
    });
  });
});
