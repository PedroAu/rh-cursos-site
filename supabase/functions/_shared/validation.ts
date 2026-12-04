// Schema de validação de inscrição para Edge Functions.
// Portado de src/lib/validation.ts (enrollmentSchema).
import { z } from "https://esm.sh/zod@4.4.3";
import { parseEnrollmentAttribution } from "./enrollment-attribution.ts";

const emailSchema = z.string().email("Email inválido").toLowerCase();

const cpfSchema = z
  .string()
  .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "CPF deve estar no formato XXX.XXX.XXX-XX")
  .transform((val) => val.replace(/\D/g, ""));

const phoneSchema = z
  .string()
  .regex(
    /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
    "Telefone deve estar no formato (XX) XXXXX-XXXX ou (XX) XXXX-XXXX"
  )
  .transform((val) => val.replace(/\D/g, ""));

const resourceIdSchema = z
  .string()
  .trim()
  .min(1, "ID é obrigatório")
  .max(80, "ID excede o tamanho permitido")
  .regex(/^[A-Za-z0-9_-]+$/, "ID inválido");

export const enrollmentSchema = z.object({
  studentName: z
    .string()
    .min(3, "Nome deve ter pelo menos 3 caracteres")
    .max(100, "Nome não pode ter mais de 100 caracteres")
    .transform((val) => val.trim()),
  email: emailSchema,
  cpf: cpfSchema,
  phone: phoneSchema,
  courseId: resourceIdSchema,
  classId: resourceIdSchema,
  organization: z
    .string()
    .max(100, "Organização não pode ter mais de 100 caracteres")
    .default("")
    .transform((val) => val.trim()),
  jobTitle: z
    .string()
    .max(100, "Cargo não pode ter mais de 100 caracteres")
    .default("")
    .transform((val) => val.trim()),
  enrollmentType: z
    .enum(["Pessoa física", "Empresa", "Órgão público"])
    .default("Pessoa física"),
  attribution: z.unknown().transform((value) => parseEnrollmentAttribution(value)).optional(),
  notes: z
    .string()
    .max(500, "Notas não podem ter mais de 500 caracteres")
    .default("")
    .transform((val) => val.trim()),
}).strict();

export type EnrollmentInput = z.infer<typeof enrollmentSchema>;

export const enrollmentReceiptSchema = z.object({
  ok: z.literal(true),
  enrollmentId: resourceIdSchema,
  classId: resourceIdSchema,
}).strict();

// Public contact forms: validate runtime input before any service-role insert.
// Limits encompass the current contact, newsletter, specialist and quote forms.
const boundedText = (maximum: number) => z.string().trim().max(maximum);
export const publicLeadSchema = z.object({
  name: z.string().trim().min(3).max(100),
  email: z.string().trim().max(254).email().toLowerCase(),
  phone: boundedText(30).optional(),
  type: z.enum(["Curso", "InCompany", "Consultoria", "Newsletter", "Orçamento", "Contato"]).default("Contato"),
  organization: boundedText(200).optional(),
  teamSize: z.number().int().positive().max(100_000).optional(),
  courseInterest: z.string().trim().min(1).max(300),
  courseId: resourceIdSchema.optional(),
  origin: z.string().trim().min(1).max(200),
  preferredModality: boundedText(100).optional(),
  trainingObjective: boundedText(1000).optional(),
  trainingTheme: boundedText(500).optional(),
  mainChallenges: boundedText(1000).optional(),
  message: boundedText(4000).optional(),
}).strict();
