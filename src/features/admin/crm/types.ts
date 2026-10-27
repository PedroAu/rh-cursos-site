export const CRM_PIPELINES = ["course", "in_company", "consulting"] as const;
export const CRM_STAGES = ["qualification", "proposal", "negotiation", "won", "lost"] as const;
export const CRM_ACTIVITY_KINDS = ["call", "email", "meeting", "task", "note"] as const;
export type CrmPipeline = (typeof CRM_PIPELINES)[number];
export type CrmStage = (typeof CRM_STAGES)[number];
export type CrmActivityKind = (typeof CRM_ACTIVITY_KINDS)[number];
export type CrmDeal = {
  id: string;
  lead_id: string;
  title: string;
  pipeline: CrmPipeline;
  stage: CrmStage;
  amount_cents: number;
  probability: number;
  owner_id: string | null;
  expected_close: string | null;
  lost_reason: string | null;
  version: number;
  created_at: string;
  updated_at: string;
};
export type CrmActivity = {
  id: string;
  deal_id: string;
  kind: CrmActivityKind;
  title: string;
  notes: string | null;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
  created_by: string;
};
export type CrmEvent = {
  id: string;
  deal_id: string;
  event_type: "deal_created" | "deal_updated" | "stage_changed" | "activity_created" | "activity_completed" | "activity_reopened";
  actor_id: string;
  occurred_at: string;
  changes: Record<string, unknown>;
};
export type CrmOwner = { id: string; name: string; email: string };
export type CrmPagination = { offset: number; limit: number; has_more: boolean };
export type CrmWorkspaceResponse = {
  ok: true;
  data: { deals: CrmDeal[]; activities: CrmActivity[]; owners: CrmOwner[] };
  counts: { deals: number; activities: number; owners: number };
  pagination: CrmPagination;
  truncated: { activities: boolean; owners: boolean };
};
export type CrmEventsResponse = {
  ok: true;
  data: { events: CrmEvent[] };
  count: number;
  pagination: CrmPagination;
};

