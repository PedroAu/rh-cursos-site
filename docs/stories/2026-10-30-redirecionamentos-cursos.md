# Redirecionamentos de cursos antigos

Status: Ready for Review

Pedro autorizou encaminhar 30 URLs de edições antigas aos cursos atuais relacionados, reconhecendo atualizações de conteúdo. A correspondência é editorial e não afirma identidade curricular histórica; em especial, a antiga página de Retenção citava EFD-Reinf.

## Critérios

- [x] Mapeamento explícito de 30 origens para os destinos aprovados, sem regras abrangentes.
- [x] Resposta 301 preserva parâmetros e usa domínio canônico.
- [ ] Verificar cada par no ambiente publicado após a entrega.
- [x] Executar gates de qualidade e revisão.

Validação: lint e typecheck aprovados; 38 testes de redirecionamento e 1.377 unitários aprovados; build com valores de teste da CI aprovado; revisão CodeRabbit sem achados. Em 31/10, suíte E2E com Supabase local separado: 199 aprovados e 223 ignorados. Para essa execução, somente no ambiente local foram adaptados a porta da checagem de segurança e o nome do contêiner de limpeza; nenhuma dessas adaptações integra a entrega. Revisão independente conferiu os 30 pares contra os registros autorizados.

## Arquivos

- middleware.ts
- src/__tests__/middleware-legacy-redirects.test.ts
- docs/stories/2026-10-30-redirecionamentos-cursos.md
