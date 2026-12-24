# LP Raio-X — páginas por público

**Status:** In Review

## História

Como gestor de um órgão público ou de uma empresa, quero uma página do Raio-X do eSocial voltada ao meu caso e um formulário de avaliação, para saber se o diagnóstico se aplica antes de conversar.

## Origem

Páginas de venda do projeto `esocial-compliance-radar` (commit `8024562`), trazidas para este site por decisão do usuário em 22/12/2026. Por decisão do usuário em 22/12/2026: sem preço (informado após o contato), sem número da OAB e contato em `info@rhcursos.com.br`. Textos aprovados pelo usuário e prazo retirado das páginas em 22/12/2026.

## Critérios de aceite

1. `/consultoria/compliance-esocial/setor-publico` e `/empresas` têm os textos do público, canonical próprio e entram no sitemap. A consultoria se chama “Compliance eSocial com Dra. Ester Lima”; o Raio-X é o diagnóstico de entrada do Método Dra. Ester Lima. Sem o público no endereço, redireciona para `/consultoria`.
2. O formulário grava pelo endpoint `leads` já existente, como lead do tipo e origem “Consultoria”, com o contexto na mensagem. Sem mudança de banco ou de Edge Function.
3. Erros em português; falha de envio preserva os campos; sucesso e métrica só após o aceite do servidor.
4. `/consultoria` e a LP do Raio-X levam às duas páginas; as páginas voltam para ambas.
5. Política de privacidade e termos descrevem o que o sistema faz de fato.
6. Desenho próprio das páginas mantido, com estilos escopados em `.rxd`.
7. As páginas não publicam preço, prazo nem número da OAB.

## Fora do escopo

- Teste A/B `?variante=` do original (não há ferramenta de medição).
- Envio real ponta a ponta em produção.

## Tarefas

- [x] Implementar.
- [x] Cobrir com testes.
- [x] Ajustar texto, legibilidade, botões e dados para busca antes de publicar.
- [x] QA no navegador (quatro páginas, três larguras, acessibilidade, formulário com envio interceptado).
- [x] Limite de CSS do CI subiu de 30 para 35 KB (decisão do usuário; uso atual 34,2 KB).
- [x] Obter as aprovações de conteúdo (confirmadas em 22/12/2026; prazo retirado das páginas).
- [x] Envio real de teste pela rota de contatos em produção (201).
- [ ] Publicar após aprovação do usuário.

## File List

- `app/consultoria/compliance-esocial/page.tsx`
- `app/consultoria/compliance-esocial/diagnostico/*`
- `app/consultoria/compliance-esocial/{setor-publico,empresas,privacidade,termos}/page.tsx`
- `app/lp/raio-x-do-esocial/raio-x-page.tsx`
- `app/lp/raio-x-do-esocial/raio-x.css`
- `app/sitemap.ts`
- `src/views/public/SpecialistContact.tsx`
- `src/__tests__/features/public/compliance-esocial-pages.test.tsx`
- `scripts/check-css-budget.mjs`
- `docs/architecture/plano-implementacao-identidade-rh-2026-10.md`
