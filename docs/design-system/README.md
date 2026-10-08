# Frontend RH Cursos — documentação canônica

Atualizado em 08/10/2026. A identidade dos impressos RH Cursos — petróleo, azul, ciano, Open Sans e geometria angular — está implementada nas superfícies autorizadas e validada localmente no candidato da Épica 22. O runtime ainda não foi publicado.

## Ordem de leitura

1. [Contrato visual e limites](DESIGN.md): fonte normativa para design, componentes, tokens e acessibilidade.
2. [Plano de implementação](../architecture/plano-implementacao-identidade-rh-2026-10.md): sequência, dependências, decisões, gates e rollback.
3. [Matriz de superfícies](matriz-superficies-identidade-rh.md): rotas, código real e validação por jornada.
4. [Épica 22](../epics/epic-22-identidade-rh-publico-admin-portais.md): backlog de execução por entregas verificáveis.
5. [ADR-017](../architecture/adr-017-identidade-visual-rh-cursos.md): evolução visual e coexistência durante a migração.
6. [Referência aprovada](reference/identidade-rh-2026-10-08/README.md): capturas congeladas, proveniência e hashes.
7. [Registro documental](registro-documental-2026-10.md): documentos ativos, baseline legado, exclusões e condição de retirada futura.

## Responsabilidade de cada fonte

| Papel | Documento | Responsabilidade |
|---|---|---|
| Instruções de contribuição | [AGENTS.md](../../AGENTS.md), [CONTRIBUTING](../CONTRIBUTING.md) | Fluxo e regras; apontam para o contrato sem duplicar valores |
| Contrato | [DESIGN.md](DESIGN.md) | Semântica visual e fronteiras do escopo |
| Mapa | [Arquitetura](../ARCHITECTURE.md), [matriz](matriz-superficies-identidade-rh.md) | O que existe e onde mudar |
| Status | [Épica 22](../epics/epic-22-identidade-rh-publico-admin-portais.md), [G3](../qa/epic22-g3-identidade-rh.md), [readiness](../qa/epic22-readiness-local.md) | Implementação validada localmente, evidências, limitações e pendências de release |
| Histórico | [ADR-014](../architecture/adr-014-redesign-trust-keith.md), [ADR-017](../architecture/adr-017-identidade-visual-rh-cursos.md), [registro documental](registro-documental-2026-10.md) | Decisões, substituições e remoções intencionais |
| Runtime | `src/design-tokens/tokens.css`, componentes e tipos | Valores e API atualmente implementados |
| Evidência de qualidade | [Checklist](../checklists/ui-a11y-review.md), relatórios datados | O que foi efetivamente verificado, em qual ambiente |

O contrato aprovado define o alvo; o runtime e as evidências G3 provam o que está aplicado no candidato local. Uma captura de protótipo não comprova integração, permissões, persistência ou desempenho do site.

## Documentação anterior

As referências HTML geradas, exports `.dc.html`, specs e sign-offs de fidelidade das épicas anteriores continuam utilizados pelos scripts existentes. São baseline legado, não o alvo da Épica 22. Não alterar seus valores visuais nem apagar consumidores para obter um resultado verde. A retirada será feita quando o harness e os baselines novos estiverem implantados com evidência de paridade.

PRDs, stories concluídas e relatórios antigos mantêm seu conteúdo como histórico. Os documentos atuais apontam para esta página, evitando que instruções de Mantine, Executive Precision ou Trust Keith sejam aplicadas como novos requisitos visuais.

## Atualização

- Mudança de papel visual: atualizar DESIGN e a decisão arquitetural correspondente.
- Mudança de rota, feature ou jornada: atualizar a matriz na mesma story.
- Mudança de fase: atualizar a épica e o status da story, com evidência.
- Remoção ou substituição: atualizar o registro documental; não recriar exports removidos sem novo consumidor justificado.
- Documento gerado: alterar o gerador, reproduzir a saída e confirmar que o resultado não altera indevidamente a evidência histórica.
