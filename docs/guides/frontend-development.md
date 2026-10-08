# Desenvolvimento do frontend RH Cursos

Atualizado em 08/10/2026. Comece pelo [índice canônico](../design-system/README.md), [contrato](../design-system/DESIGN.md) e [plano](../architecture/plano-implementacao-identidade-rh-2026-10.md).

## Setup local

1. Use Node conforme `engines` de `package.json` (atualmente >=24) e npm.
2. Execute `npm install` na raiz da aplicação.
3. Copie `.env.example` para `.env.local` e configure um ambiente de desenvolvimento/teste apropriado. Não reutilize credenciais ou dados reais de produção nas fixtures.
4. Execute `npm run dev`; escolha outra porta com `npm run dev -- -p 3001` se necessário.

Para banco/E2E, consultar [Supabase isolado](e2e-isolated-supabase-ci.md). Não publicar nem migrar banco apenas para conferir uma mudança documental ou visual.

## Onde alterar

| Trabalho | Local |
|---|---|
| Rota/metadados/SSR | `app/` |
| Header/footer público | `src/features/public-shell/` |
| Sidebar/topbar/mobile autenticado | `src/features/admin-shell/` |
| Tela/feature pública | `src/features/public/`, com composições reais ainda em `src/views/public/` |
| Dashboard e recursos admin | `src/features/admin/`, com CRUD compartilhado em `src/views/admin/AdminResourcePage.tsx` |
| Portais aluno/instrutor | Rotas correspondentes e `src/views/portal/` |
| Primitivas/padrões | `src/components/ui/`, `src/components/patterns/` |
| Tokens | `src/design-tokens/tokens.css` e adaptadores |

A [matriz de superfícies](../design-system/matriz-superficies-identidade-rh.md) contém os arquivos e testes por rota. Não assumir que todos os `views` são apenas reexports.

## Fluxo de manutenção do novo layout

Selecionar a story aplicável, conferir dependências e critérios, identificar consumidores, aplicar a menor mudança verificável e registrar visual/testes. A implementação da Épica 22 está em Ready for Review local e serve de baseline do candidato manifestado. Os aliases compatíveis continuam necessários; não introduzir Mantine/Emotion nem copiar o JavaScript estático da prévia para o backend real.

A LP DP do Zero permanece fora desta frente, inclusive da auditoria/captura. Mudanças globais de fontes, CSS ou componentes precisam de isolamento para não afetá-la. Dialogs e toasts por portal devem receber o mesmo escopo visual do módulo.

## Verificação

- Documentação: links locais, referências/hashes, reprodução de saídas geradas e `git diff --check`.
- Fundação/componentes: lint, typecheck, unitários relevantes, validação DS, Storybook e acessibilidade conforme a story.
- Rotas/jornadas: testes funcionais, dados reais do ambiente controlado, navegação por teclado, estados de erro/vazio/loading e revisão visual em 375/768/1440px.
- Entrega: build, gates do projeto, [G3 da Épica 22](../qa/epic22-g3-identidade-rh.md) e fluxo de deploy em [DEPLOYMENT](../DEPLOYMENT.md); publicação exige G4 específico após a validação.

Não atualizar snapshots apenas para remover uma falha: comparar a superfície com a referência aprovada e registrar a decisão de mudança.

## Problemas comuns

- **Tema legado em dialog/toast:** conferir onde o portal monta e quais variáveis CSS herda.
- **Fonte diferente da referência:** conferir `next/font`, variável do shell e fallbacks; não trocar o root layout indiscriminadamente.
- **Tabela alarga o celular:** região de scroll precisa conter a tabela e elementos posicionados; manter nome acessível e alternativa por teclado.
- **Form perde edição:** preservar estado controlado, validação e dados em re-render, filtro ou troca de painel.
- **QA visual difere da operação:** conferir fixture, SSR, sessão e endpoint; screenshots de mocks não provam regra comercial.
