import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "../../middleware";

const redirectCases = [
  ["/agenda-cursos", "/agenda/"],
  [
    "/curso-departamento-pessoal",
    "/cursos/curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt/",
  ],
  ["/cursos-in-company", "/in-company/"],
  ["/especialista", "/falar-com-especialista/"],
  [
    "/informa-es-do-evento-e-registro/curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1-1",
    "/cursos/curso-de-interpretacao-dos-requisitos-da-norma-iso-iec-20000-1/",
  ],
  [
    "/informa-es-do-evento-e-registro/curso-intensivo-e-pratico-de-esocial-para-orgaos-publicos-2024-01-24-08-30",
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  ],
  [
    "/informa-es-do-evento-e-registro/curso-esocial-1-3-na-pratica-validacao-envio-para-orgao-publico",
    "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/",
  ],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-agosto", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-05-13-08-30", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-esocial-para-orgaos-publicos-pratico-2023-01-23-08-30", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-1-3-1-7", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-administracao-publica-jan-26", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-completo-de-departamento-pessoal-para-administracao-publica-2026-05-18-08-30", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-administracao-publica-2026-02-23-08-30", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-de-assistente-em-departamento-pessoal-primeiro-passo", "/cursos/departamento-pessoal-do-zero/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-04-28-08-30", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-atualizacao-em-esocial-novo-leiaute-marco25", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-jan-26", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-esocial-pratico-para-orgaos-publicos", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-julho", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-novembro", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-outubro", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-esocial-pratico-para-orgaos-publicos-setembro", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-do-esocial-novo-leiaute-1-3-para-orgaos-publico-2026-06-22-08-30", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-11-13-08-30", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-completo-2024-04-18-08-30", "/cursos/curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-atualizacao-esocial-novo-leiaute", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-12-12-08-30", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-pratico-de-atualizacao-em-esocial-novo-leiaute-dezembro", "/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3/"],
  ["/informa-es-do-evento-e-registro/curso-de-departamento-pessoal-para-orgaos-publicos-celetista-2024-08-15-08-30", "/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica/"],
  ["/informa-es-do-evento-e-registro/curso-de-formacao-de-especialista-em-folha-de-pagamento-junho-2026", "/cursos/curso-de-formacao-de-especialista-em-folha-de-pagamento/"],
  ["/informa-es-do-evento-e-registro/curso-de-auditoria-em-folha-de-pagamento-outubro", "/cursos/curso-de-auditoria-da-folha-de-pagamento/"],
  ["/informa-es-do-evento-e-registro/curso-de-auditoria-na-folha-de-pagamento-jan-26", "/cursos/curso-de-auditoria-da-folha-de-pagamento/"],
  ["/informa-es-do-evento-e-registro/curso-de-auditoria-na-folha-de-pagamento-abril-26", "/cursos/curso-de-auditoria-da-folha-de-pagamento/"],
  ["/informa-es-do-evento-e-registro/como-elaborar-julgar-planilha-preco-acordo-in-05-2017-fev-26", "/cursos/curso-de-como-elaborar-e-julgar-planilha-de-preco-de-acordo-com-a-in-n-05-2017/"],
  ["/informa-es-do-evento-e-registro/curso-de-retencao-tributaria-na-fonte-ir-inss-iss-pis-confins-e-csll-e-info-na-efd-reinf-com-foco-em-orgaos-publicos", "/cursos/curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria/"],
  ["/informa-es-do-evento-e-registro/curso-de-retencao-tributaria-irrf-crfs-pis-cofins-inss-iss-2", "/cursos/curso-de-retencao-tributaria-na-fonte-e-contribuicoes-sociais-com-a-reforma-tributaria/"],
] as const;

describe("legacy 404 redirects", () => {
  it.each(redirectCases)("redirects %s directly to the canonical destination", async (source, target) => {
    const request = new NextRequest(`http://rhcursos.com.br${source}?utm_source=legacy`, {
      headers: { host: "rhcursos.com.br", "x-forwarded-proto": "http" },
    });

    const response = await middleware(request);

    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe(
      `https://www.rhcursos.com.br${target}?utm_source=legacy`,
    );
    expect(response.headers.get("content-signal")).toBe(
      "search=yes, ai-input=yes, ai-train=yes",
    );
  });

  it("does not redirect a near-match", async () => {
    const request = new NextRequest("https://www.rhcursos.com.br/agenda-cursos-extra");

    const response = await middleware(request);

    expect(response.status).toBe(200);
  });
});
