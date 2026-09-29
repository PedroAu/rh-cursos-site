import { AdminResourceError } from "./admin-resource-errors.ts";

type EnrollmentClassRef = {
  id: string;
  status: string;
};

export function isEnrollmentClassOpen(classRef: Pick<EnrollmentClassRef, "status">): boolean {
  return classRef.status === "Aberta" || classRef.status === "PoucasVagas";
}

export function resolveEnrollmentClassIdOrThrow({
  directClass,
}: {
  directClass: EnrollmentClassRef | null;
}): string {
  if (directClass?.id && isEnrollmentClassOpen(directClass)) {
    return directClass.id;
  }

  throw new AdminResourceError(
    "A turma selecionada não está mais disponível. Escolha outra turma.",
    409
  );
}
