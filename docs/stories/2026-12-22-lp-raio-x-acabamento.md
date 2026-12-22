# LP Raio-X — acabamento de toque, texto e movimento

**Status:** In Review

## História

Como visitante da LP Raio-X do eSocial no celular, quero tocar, ler e abrir os itens sem tropeços, para chegar ao contato com facilidade.

## Origem

Revisão de acabamento de 22/12/2026, com os cinco ajustes aprovados pelo usuário. Sem mudança de texto.

## Critérios de aceite

1. Em até 760 px, logos, “Vamos conversar” e telefone do rodapé têm área de toque de 44 px de altura, sem mudar o desenho.
2. Botões de WhatsApp encolhem levemente ao serem pressionados, exceto com redução de movimento.
3. O efeito de passar o mouse só vale em telas com mouse.
4. Em até 760 px, o título final mantém só a quebra antes de “a mesma dúvida”; parágrafos evitam palavra sozinha na última linha.
5. Menu móvel e respostas das dúvidas entram com transição curta, desligada com redução de movimento.

## Tarefas

- [x] Implementar.
- [x] Cobrir com testes E2E.
- [ ] Publicar após aprovação do usuário. Aprovado em 22/12/2026.

## File List

- `app/lp/raio-x-do-esocial/raio-x.css`
- `app/lp/raio-x-do-esocial/raio-x-page.tsx`
- `tests/raio-x-landing.spec.ts`
