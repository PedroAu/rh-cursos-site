import { describe, expect, it } from "vitest";
import { usesStrictPageCsp } from "@/lib/security/csp-scope";
describe("owner-approved strict CSP scope",()=>{
  it.each(['/admin','/admin/crm/','/login/','/recuperar-senha','/auth/confirm','/api/auth/session','/aluno/','/instrutor','/cursos/esocial/checkout/','/lp/departamento-pessoal-do-zero/checkout'])('protects %s',path=>expect(usesStrictPageCsp(path)).toBe(true));
  it.each(['/','/cursos','/blog/post','/agenda/','/sobre','/lp/departamento-pessoal-do-zero','/administracao'])('preserves public cache for %s',path=>expect(usesStrictPageCsp(path)).toBe(false));
});
