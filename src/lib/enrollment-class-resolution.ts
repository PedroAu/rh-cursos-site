import type { TrainingClass } from "@/types";
import { parseDate } from "@/lib/utils";

const OPEN_CLASS_STATUSES = new Set<TrainingClass["status"]>([
  "Inscrições abertas",
  "Poucas vagas",
]);

// Visibilidade pública e elegibilidade para pré-inscrição são conceitos
// distintos. Uma turma ainda pode orientar a decisão do visitante mesmo sem
// vagas ou antes da abertura das inscrições.
const DISPLAYABLE_CLASS_STATUSES = new Set<TrainingClass["status"]>([
  ...OPEN_CLASS_STATUSES,
  "Em breve",
]);

const BUSINESS_TIME_ZONE = "America/Sao_Paulo";

type EnrollmentPeriodClass = Pick<TrainingClass, "endDate" | "modality" | "startDate">;

function dateKeyInBusinessTimeZone(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone: BUSINESS_TIME_ZONE,
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function businessDateKey(value: string) {
  const civilDate = /^(\d{4}-\d{2}-\d{2})(?:$|T)/.exec(value.trim());

  if (civilDate && !value.includes("T")) {
    return civilDate[1];
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateKeyInBusinessTimeZone(date);
}

export function isEnrollmentClassWithinPeriodAt(
  trainingClass: EnrollmentPeriodClass,
  now: Date,
) {
  const today = dateKeyInBusinessTimeZone(now);
  const startDate = businessDateKey(trainingClass.startDate);
  const endDate = businessDateKey(trainingClass.endDate);

  if (trainingClass.modality === "Gravado" && !endDate) {
    return true;
  }

  const enrollmentEndDate = endDate || startDate;
  return Boolean(enrollmentEndDate) && enrollmentEndDate >= today;
}

export function isEnrollmentClassWithinPeriod(trainingClass: EnrollmentPeriodClass) {
  return isEnrollmentClassWithinPeriodAt(trainingClass, new Date());
}

/**
 * The persisted status is the source of truth for manual closures. An open
 * status can never outlive the final civil day of its enrollment period,
 * however: the scheduled database reconciliation may run a few minutes after
 * midnight, while the admin page must be correct as soon as it is rendered.
 */
export function getTrainingClassOperationalStatusAt(
  trainingClass: Pick<TrainingClass, "endDate" | "modality" | "startDate" | "status">,
  now: Date,
): TrainingClass["status"] {
  if (
    trainingClass.status !== "Encerrada" &&
    !isEnrollmentClassWithinPeriodAt(trainingClass, now)
  ) {
    return "Encerrada";
  }

  return trainingClass.status;
}

export function getTrainingClassOperationalStatus(
  trainingClass: Pick<TrainingClass, "endDate" | "modality" | "startDate" | "status">,
) {
  return getTrainingClassOperationalStatusAt(trainingClass, new Date());
}

export function isTrainingClassSoldOut(trainingClass: Pick<TrainingClass, "availableSeats">) {
  return trainingClass.availableSeats <= 0;
}

export function isEnrollmentClassOpenAt(
  trainingClass: Pick<TrainingClass, "availableSeats" | "endDate" | "modality" | "startDate" | "status">,
  now: Date,
) {
  return (
    OPEN_CLASS_STATUSES.has(trainingClass.status) &&
    !isTrainingClassSoldOut(trainingClass) &&
    isEnrollmentClassWithinPeriodAt(trainingClass, now)
  );
}

export function isEnrollmentClassOpen(
  trainingClass: Pick<TrainingClass, "availableSeats" | "endDate" | "modality" | "startDate" | "status">,
) {
  return isEnrollmentClassOpenAt(trainingClass, new Date());
}

export function isEnrollmentClassDisplayable(
  trainingClass: Pick<TrainingClass, "endDate" | "modality" | "startDate" | "status">,
) {
  return DISPLAYABLE_CLASS_STATUSES.has(trainingClass.status) && isEnrollmentClassWithinPeriod(trainingClass);
}

export function isUpcomingEnrollmentClassAt(
  trainingClass: Pick<TrainingClass, "availableSeats" | "endDate" | "modality" | "startDate" | "status">,
  now: Date,
) {
  const startDate = businessDateKey(trainingClass.startDate);
  return Boolean(startDate) && startDate >= dateKeyInBusinessTimeZone(now) && isEnrollmentClassOpenAt(trainingClass, now);
}

export function isUpcomingEnrollmentClass(
  trainingClass: Pick<TrainingClass, "availableSeats" | "endDate" | "modality" | "startDate" | "status">,
) {
  return isUpcomingEnrollmentClassAt(trainingClass, new Date());
}

export function getOpenEnrollmentClasses(classes: TrainingClass[], courseId: string) {
  return classes
    .filter((trainingClass) => trainingClass.courseId === courseId && isEnrollmentClassOpen(trainingClass))
    .sort((left, right) => parseDate(left.startDate).getTime() - parseDate(right.startDate).getTime());
}

export function getDisplayableEnrollmentClasses(classes: TrainingClass[], courseId: string) {
  return classes
    .filter((trainingClass) => trainingClass.courseId === courseId && isEnrollmentClassDisplayable(trainingClass))
    .sort((left, right) => parseDate(left.startDate).getTime() - parseDate(right.startDate).getTime());
}

/**
 * Preço da turma é opcional no formulário (0 = não preenchido, não "grátis").
 * Retorna null quando turma e curso estão ambos sem preço definido, para o
 * chamador exibir "Sob consulta" em vez de R$ 0,00.
 */
export function resolveDisplayPrice(classPrice: number | undefined, coursePrice: number): number | null {
  const effectivePrice = classPrice && classPrice > 0 ? classPrice : coursePrice;
  return effectivePrice > 0 ? effectivePrice : null;
}

export function resolveOpenEnrollmentClassId({
  classes,
  requestedClassId,
  preferredClassId,
}: {
  classes: TrainingClass[];
  requestedClassId?: string;
  preferredClassId?: string;
}) {
  const openClasses = classes.filter(isEnrollmentClassOpen);

  // A class explicitly selected by the visitor is an invariant of the
  // submission contract. If it became unavailable, return no class so the UI
  // can ask for a new choice instead of silently switching the enrollment.
  if (requestedClassId) {
    return openClasses.find((trainingClass) => trainingClass.id === requestedClassId)?.id ?? "";
  }

  return (
    openClasses.find((trainingClass) => trainingClass.id === preferredClassId)?.id ??
    openClasses[0]?.id ??
    ""
  );
}

/** Carga horária exibida: a da turma, quando informada, ou a do curso. */
export function resolveDurationLabel(
  course: { durationLabel: string },
  trainingClass?: { durationHours?: number } | null
) {
  return trainingClass?.durationHours ? `${trainingClass.durationHours}h` : course.durationLabel;
}
