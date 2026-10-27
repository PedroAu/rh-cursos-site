# Épica 22 — readiness local do candidato

> **Atualização pós-release (27/10/2026):** o usuário autorizou G4 e a publicação foi executada sobre `main` no commit `91ec57653f0c27a713e86d584a7dd0d0c011d11a`. Deploy, migrations remotas, secrets por nome, Edge Functions e smoke técnico passaram. O registro auditável atual está em [`release-production-2026-10-27.md`](release-production-2026-10-27.md). O conteúdo abaixo preserva a evidência histórica do candidato local de 08/10/2026.

**Data:** 08/10/2026
**Estado:** **Ready for Review local**
**G3:** PASS local, conforme [`epic22-g3-identidade-rh.md`](epic22-g3-identidade-rh.md)
**G4:** `AUTHORIZED AND EXECUTED` em 27/10/2026
**G5:** `TECHNICAL PASS / COMMERCIAL AND HUMAN SIGN-OFF OPEN`

## Identificação do candidato

| Item | Valor |
| --- | --- |
| HEAD base | `90e3a6dfa9b685ec24f1de5709cefb47e538eff0` |
| Estado Git | working tree local com mudanças ainda não commitadas; o SHA isolado não identifica o candidato |
| Manifesto | [`epic22-candidate-manifest.json`](epic22-candidate-manifest.json) |
| Node / npm | `v25.8.1` / `11.16.0` |
| Build | Next.js com webpack, 42 páginas, build ID `llZaKfjtvAKWYV51QFLd5` |
| Árvore `.next` | SHA-256 `2e047904a9e69d24aa4ad49b9fdddc6b9e7b63d26b78541601ea81b1fe7766c5`, 670 arquivos |
| Arquivo local do ensaio | `/tmp/epic22-candidate-next-final.tar.gz` |
| SHA-256 do arquivo | `941b38baae8c2f4d8f5575ddbb2f0db96cdf858b93265e3bee34136510e8575f` |

O arquivo em `/tmp` é uma evidência local efêmera, não um artefato publicado. Ele deve ser regenerado sobre o manifesto aprovado antes de qualquer G4.

## Ensaio de rollback local

1. A árvore `.next` foi arquivada e restaurada em outro diretório.
2. A árvore restaurada contém 670 arquivos e reproduziu exatamente o SHA-256 agregado `2e047904a9e69d24aa4ad49b9fdddc6b9e7b63d26b78541601ea81b1fe7766c5`.
3. O artefato restaurado foi servido localmente; `/`, `/cursos` e `/login` responderam HTTP 200 e apresentaram seus marcadores esperados.
4. Em `/`, a retirada local de `data-rh-ui="v3"` removeu o escopo visual sem remover o `main`: `--tk-brand` mudou de `#115d82` para o baseline `#0c6a83`, `--tk-ink` de `#052c41` para `#222525` e a fonte voltou de Open Sans para Inter.
5. Nenhum dado, API ou schema foi revertido ou alterado durante o ensaio.

**Limite:** o arquivo restaurado é o próprio candidato atual. Não havia um artefato anterior de produção, identificado e disponível localmente, para provar a reversão real de uma release. O mecanismo de arquivo/restauração e a chave de escopo visual foram comprovados; a seleção e validação do artefato estável anterior continuam como pré-condição de G4.

## Pacote de revisão

- Evidência integrada: [`epic22-g3-identidade-rh.md`](epic22-g3-identidade-rh.md)
- Revisão admin: [`epic22-admin-visual-review-2026-10-08.md`](epic22-admin-visual-review-2026-10-08.md)
- Revisão público/portais: [`epic22-public-portals-visual-review-2026-10-08.md`](epic22-public-portals-visual-review-2026-10-08.md)
- Runbook futuro: [`release-identidade-rh.md`](../guides/release-identidade-rh.md)
- Candidato e hashes: [`epic22-candidate-manifest.json`](epic22-candidate-manifest.json)

## Pendências registradas antes da publicação — estado atualizado

- **Aberta:** revisão humana final das evidências visuais e do candidato manifestado.
- **Aberta:** sessão manual com leitor de tela e zoom nativo a 200%, ou decisão explícita sobre a evidência equivalente já produzida.
- **Aberta:** aceite da divergência de LCP simulado versus observado e definição de monitoramento de campo após release; INP permanece sem aprovação de campo.
- **Resolvida em 27/10/2026:** versão anterior do Worker identificada como `22023b9b-e845-4b98-af45-a36f64478005`; owner operacional continua sendo `@devops`.
- **Resolvida em 27/10/2026:** presença das variáveis do ambiente de produção conferida por nome, sem imprimir valores.
- **Resolvida em 27/10/2026:** autorização direta do usuário para G4, workflows, deploy e publicação recebida e executada.

## Decisão atual

O candidato histórico foi promovido e a release técnica está publicada. O pipeline oficial, as migrations remotas, o frontend, as Edge Functions e os smokes seguros passaram. Pagamento e envio reais não foram executados sem parâmetros explícitos, e os review gates humanos continuam abertos; por isso G5 não está encerrado como homologação comercial/humana.
