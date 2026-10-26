import type { SupabaseClient } from "@supabase/supabase-js";

export type AuthenticatorAssuranceLevel = "aal1" | "aal2";
export type VerifiedFactor = { id: string; factor_type?: string; status?: string };

/** Read factors from Auth on each request; JWT nextLevel alone can be stale. */
export async function readVerifiedMfaFactors(client: SupabaseClient): Promise<VerifiedFactor[] | null> {
  try {
    const { data, error } = await client.auth.mfa.listFactors();
    if (error || !data || !Array.isArray(data.all)) return null;
    return data.all.filter((factor) => factor.status === "verified");
  } catch {
    return null;
  }
}

/** Matches SQL: AAL2, or AAL1 only while no verified factor exists. Fail closed. */
export async function readSessionAssurance(client: SupabaseClient): Promise<AuthenticatorAssuranceLevel | null> {
  const factors = await readVerifiedMfaFactors(client);
  if (!factors) return null;
  try {
    const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) return null;
    if (data?.currentLevel === "aal2") return "aal2";
    if (data?.currentLevel === "aal1" && factors.length === 0) return "aal1";
    return null;
  } catch {
    return null;
  }
}

