"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { BarePageShell } from "@/components/next-page-shell";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@/lib/router-compat";

type RecoveryRole = "student" | "instructor" | "admin";

function readRecoveryRole(value: string | null): RecoveryRole | null {
  return value === "student" || value === "instructor" || value === "admin" ? value : null;
}

function ConfirmContent() {
  const navigate = useNavigate();
  const searchParams = useSearchParams();
  const [{ initialSearchParams, role }] = useState(() => {
    const initialSearchParams = new URLSearchParams(searchParams.toString());
    return { initialSearchParams, role: readRecoveryRole(initialSearchParams.get("role")) };
  });
  const handledRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const recoveryHref = `/recuperar-senha${role ? `?role=${role}` : ""}`;
  const loginHref = `/login${role ? `?role=${role}` : ""}`;
  const updatePasswordHref = `/recuperar-senha?mode=update${role ? `&role=${role}` : ""}`;

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = hashParams.get("access_token");
    const refreshToken = hashParams.get("refresh_token");
    const code = initialSearchParams.get("code");
    const tokenHash = initialSearchParams.get("token_hash");

    if (window.location.hash || code || tokenHash) {
      window.history.replaceState(null, "", `/auth/confirm${role ? `?role=${role}` : ""}`);
    }

    if (code || tokenHash) {
      void (async () => {
        try {
          const response = await fetch("/api/auth/password-recovery/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...(code ? { code } : { tokenHash }) }),
          });
          if (!response.ok) throw new Error("confirm");
          navigate(updatePasswordHref);
        } catch {
          setError("Não foi possível validar o link. Solicite uma nova recuperação.");
        }
      })();
      return;
    }

    if (!accessToken || !refreshToken) {
      setError("Link de recuperação inválido ou expirado.");
      return;
    }

    void (async () => {
      try {
        const response = await fetch("/api/auth/password-recovery/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken, refreshToken }),
        });
        if (!response.ok) throw new Error("session");
        navigate(updatePasswordHref);
      } catch {
        setError("Não foi possível validar o link. Solicite uma nova recuperação.");
      }
    })();
  }, [initialSearchParams, navigate, role, updatePasswordHref]);

  useEffect(() => {
    if (error) messageRef.current?.focus();
  }, [error]);

  return (
    <BarePageShell>
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="grid max-w-md gap-4 text-center">
          <p
            ref={messageRef}
            tabIndex={error ? -1 : undefined}
            role={error ? "alert" : "status"}
            className="text-body-small text-tk-ink-muted"
          >
            {error ?? "Validando seu link de recuperação…"}
          </p>
          {error ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button type="button" onClick={() => navigate(recoveryHref)}>Solicitar novo link</Button>
              <Button type="button" variant="outline" onClick={() => navigate(loginHref)}>Voltar ao login</Button>
            </div>
          ) : null}
        </div>
      </main>
    </BarePageShell>
  );
}

export default function Page() {
  return <Suspense fallback={<main className="flex min-h-screen items-center justify-center px-6 py-12" /> }><ConfirmContent /></Suspense>;
}
