# Épica 17 — auditoria somente leitura dos dados de produção

**Executado em:** 27/10/2026, 13:44 BRT (`2026-10-27T16:44:30.817571Z`)
**Escopo:** Story 17.12
**Resultado:** consulta remota concluída; nenhuma mutação executada

## Proteções aplicadas

- conexão pelo projeto Supabase já vinculado ao repositório;
- transação iniciada com `BEGIN TRANSACTION READ ONLY`;
- resultado confirmou `transaction_read_only = on`;
- `ROLLBACK` explícito ao final;
- timeout local de 30 segundos;
- nenhuma informação pessoal ou identificador de lead/aluno retornado;
- consulta versionada em [`audit_epic17_production_data.sql`](../../supabase/sql/audit_epic17_production_data.sql), SHA-256 `9d81bd2e9416a5ffb86433d9ac2b465b8a664ae5510f7a8affcacbaa7dd73172`.

Comando reproduzível:

```sh
npx supabase db query --linked --output json --file supabase/sql/audit_epic17_production_data.sql
```

## Resultado agregado

| Critério conservador | Linhas | Decisão técnica |
| --- | ---: | --- |
| Lead ativo com telefone placeholder `(61) 90000-0000` | 0 | nenhuma limpeza necessária |
| Curso ativo com `rating = 4.8` e nenhuma avaliação | 0 | nenhuma limpeza necessária |
| Turma ativa com preço zero e curso com preço positivo | 2 | não alterar automaticamente; revisar abaixo |
| Turma e curso com preço zero | 0 | nenhuma ocorrência “Sob consulta” encontrada |

## Amostra não pessoal para revisão de preço

| Curso | Início | Status | Preço da turma | Preço-base do curso |
| --- | --- | --- | ---: | ---: |
| `a-gestao-de-pessoas-e-a-promocao-da-defesa-dos-direitos-dos-trabalhadores-lgbtqia` | 03/03/2027 | Aberta | R$ 0,00 | R$ 800,00 |
| `curso-de-departamento-pessoal-na-pratica-formacao-completa-em-rotinas-trabalhistas-clt` | 10/09/2026 | Aberta | R$ 0,00 | R$ 1.990,90 |

O comportamento público atual usa o preço-base quando `preco_turma <= 0`, portanto essas duas linhas não produzem “R$ 0,00” no catálogo. Ainda assim, o responsável comercial deve decidir se zero significa herdar o preço-base ou se cada turma deve receber valor explícito.

## Conclusão

Não existe hoje linha elegível para as duas correções automáticas propostas na Story 17.12. Criar ou executar uma migration de limpeza para esses critérios seria um no-op e adicionaria risco sem benefício. As duas turmas com preço zero permanecem intactas, conforme o requisito de não alterar esse campo automaticamente.

Esta evidência vale para o snapshot consultado. Ela não autoriza uma mutation futura e não substitui nova auditoria imediatamente antes de qualquer limpeza remota.
