import { z } from "zod";
import { CRM_ACTIVITY_KINDS, CRM_PIPELINES, CRM_STAGES } from "@/features/admin/crm/types";

export const crmIdSchema = z.uuid();
const title = z.string().trim().min(1).max(240);
const reason = z.string().trim().min(1).max(1000).nullable();
const date = z.iso.date().nullable();
const timestamp = z.iso.datetime({ offset: true }).nullable();
const dealFields = {
  title,
  pipeline: z.enum(CRM_PIPELINES),
  stage: z.enum(CRM_STAGES),
  amount_cents: z.number().int().min(0).max(1_000_000_000_000),
  probability: z.number().int().min(0).max(100),
  owner_id: crmIdSchema.nullable(),
  expected_close: date,
  lost_reason: reason,
};

export const createDealSchema = z.object({
  id: crmIdSchema.optional(),
  lead_id: z.string().trim().min(1).max(80),
  ...dealFields,
  stage: dealFields.stage.default("qualification"),
  owner_id: dealFields.owner_id.default(null),
  expected_close: date.default(null),
  lost_reason: reason.default(null),
}).strict().superRefine((value, ctx) => {
  if (value.stage === "lost" && !value.lost_reason) {
    ctx.addIssue({ code: "custom", path: ["lost_reason"], message: "Informe o motivo da perda." });
  }
  if (value.stage !== "lost" && value.lost_reason !== null) {
    ctx.addIssue({ code: "custom", path: ["lost_reason"], message: "Motivo de perda só se aplica a oportunidades perdidas." });
  }
});
export const updateDealSchema = z.object(dealFields).partial().extend({
  version: z.number().int().min(1).max(2_147_483_646),
}).strict().superRefine((value, ctx) => {
  if (Object.keys(value).length === 1) ctx.addIssue({ code: "custom", message: "Informe uma alteração." });
  if (value.stage !== undefined && value.stage !== "lost" && value.lost_reason != null) {
    ctx.addIssue({ code: "custom", path: ["lost_reason"], message: "Motivo de perda só se aplica a oportunidades perdidas." });
  }
});
export const createActivitySchema = z.object({
  id: crmIdSchema.optional(),
  deal_id: crmIdSchema,
  kind: z.enum(CRM_ACTIVITY_KINDS),
  title,
  notes: z.string().trim().max(4000).nullable().default(null),
  due_at: timestamp.default(null),
}).strict();
export const completeActivitySchema = z.object({ completed: z.boolean() }).strict();
export const crmPaginationSchema = z.object({
  offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
  limit: z.coerce.number().int().min(1).max(200).default(100),
}).strict();
export type CreateCrmDealInput = z.infer<typeof createDealSchema>;
export type UpdateCrmDealInput = z.infer<typeof updateDealSchema>;
export type CreateCrmActivityInput = z.infer<typeof createActivitySchema>;

