-- Fábrica editorial semanal: dois novos rascunhos, sem publicação.
-- Inserção idempotente por slug; um registro existente, inclusive revisado, não é sobrescrito.

with drafts (
  id, titulo, slug, resumo, conteudo, categoria, tags, autor, tempo_leitura, imagem_url,
  seo_titulo, seo_descricao, target_curso_id
) as (
values
  (
    'post-fabrica-esocial-13',
    'Como conferir os totalizadores S-5001, S-5002 e S-5011 antes do fechamento',
    'como-conferir-os-totalizadores-s-5001-s-5002-e-s-5011-antes-do-fechamento',
    'Use uma sequência de conferência para relacionar remuneração, pagamentos e totalização por contribuinte antes do fechamento da folha no eSocial.',
    $content$
# Como conferir os totalizadores S-5001, S-5002 e S-5011 antes do fechamento

## Resposta curta

Antes de fechar a folha, confira primeiro os retornos por trabalhador e depois o total por contribuinte. O S-5001 reúne contribuições sociais por trabalhador; o S-5002 trata do IRRF por trabalhador; e o S-5011 consolida contribuições sociais do declarante depois do fechamento. A comparação só é útil se a equipe souber quais eventos, relatórios da folha e vigências estão por trás de cada valor.

Os nomes dos retornos não dizem, sozinhos, que a obrigação está correta. Eles ajudam a localizar a etapa que precisa de revisão. A conclusão sobre incidências, bases ou tratamento de um vínculo depende da regra aplicável e do caso concreto.

## Sequência de conferência

1. **Feche a lista de movimentos da competência.** Relacione admissões, desligamentos, afastamentos, alterações de remuneração, pagamentos e exclusões que possam afetar os eventos remuneratórios ou de pagamento.
2. **Escolha uma amostra e as exceções.** Inclua situações fora do padrão, rubricas alteradas, valores relevantes e trabalhadores que tiveram movimentação. Registre o critério para que a conferência possa ser refeita.
3. **Compare a remuneração com o S-5001.** Para cada caso selecionado, confronte o relatório que originou a folha, as rubricas e os dados que chegaram ao evento remuneratório. O manual do eSocial informa que os totalizadores por trabalhador são devolvidos à medida que os eventos de remuneração e pagamento são recebidos.
4. **Compare pagamentos e IRRF com o S-5002.** Verifique se o pagamento informado e os dados remuneratórios referenciados explicam o retorno. Não ajuste o valor diretamente no totalizador: volte ao evento e à evidência de origem.
5. **Após o S-1299, leia o S-5011.** Confronte o consolidado do declarante com os relatórios que a equipe usa para a competência. Se houver diferença, classifique-a como dado de origem, vigência de tabela, evento pendente, integração ou questão que exige análise técnica.
6. **Arquive a trilha da decisão.** Guarde relatório de origem, critério da amostra, retorno consultado, recibos, pendências e responsável por cada correção.

## Checklist antes do fechamento

- [ ] Movimentos da competência estão identificados e têm documentação de origem.
- [ ] Amostra e exceções foram selecionadas com critério registrado.
- [ ] S-5001 foi confrontado com a remuneração e as rubricas dos casos escolhidos.
- [ ] S-5002 foi confrontado com os pagamentos e informações que o sustentam.
- [ ] Tabelas e vigências que afetam os cálculos foram verificadas.
- [ ] Após o fechamento, o S-5011 foi comparado com os relatórios da competência.
- [ ] Diferenças têm causa provável, responsável e prazo de retorno.

## Quando a conferência precisa parar e pedir análise

Não trate uma divergência como simples parametrização quando ela envolver incidência previdenciária, imposto de renda, natureza de rubrica, decisão judicial, regime do trabalhador ou regra específica do ente público. Nesses casos, preserve a evidência e encaminhe a questão para a área jurídica, tributária, previdenciária ou para o suporte técnico competente. O próprio canal técnico do eSocial não resolve interpretação de direito material.

## Perguntas frequentes

### O S-5011 é consultado antes ou depois do fechamento?

O Manual de Orientação do eSocial descreve os totalizadores do declarante, entre eles o S-5011, como gerados após o fechamento da folha. Por isso, a equipe pode usar S-5001 e S-5002 na conferência dos casos selecionados e reservar a conciliação do S-5011 para a etapa posterior ao S-1299.

### Alterar uma tabela atualiza um totalizador já calculado?

Não necessariamente. O MOS S-1.3 alerta que uma mudança de tabela que afete o cálculo só produz efeito quando o evento que originou o totalizador for reenviado. Antes de retransmitir, confirme a vigência, o evento alcançado e a autorização da correção.

## Fontes oficiais

- [Documentação técnica e MOS S-1.3 do eSocial](https://www.gov.br/esocial/pt-br/documentacao-tecnica)
- [Leiautes do eSocial S-1.3](https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-07-2026/index.html/view)
- [Orientação oficial sobre eventos de totalização](https://www.gov.br/esocial/pt-br/canais_atendimento/formularios/empresas/Totalizacao_CP_IR)

O [Curso de eSocial Prático para Órgãos Públicos](/cursos/curso-de-esocial-pratico-para-orgaos-publicos-atualizado-com-o-novo-leiaute-1-3) aprofunda a leitura de eventos, totalizadores e retornos em rotinas do setor público. Consulte a programação vigente no catálogo antes da inscrição.
    $content$,
    'eSocial',
    '["eSocial","S-5001","S-5002","S-5011","fechamento da folha","órgãos públicos"]'::jsonb,
    'Equipe RH Cursos',
    '9 min',
    '/images/courses/departamento-pessoal-esocial.jpg',
    'Como conferir S-5001, S-5002 e S-5011 no eSocial',
    'Checklist para conferir totalizadores do eSocial antes e depois do fechamento da folha.',
    'course-2026-esocial-s13-publico'
  ),
  (
    'post-fabrica-dp-13',
    'O que conferir na DCTFWeb antes de emitir o DARF?',
    'o-que-conferir-na-dctfweb-antes-de-emitir-o-darf',
    'Confira a origem dos débitos, os créditos e as pendências da DCTFWeb antes de emitir o DARF, registrando o que depende de validação especializada.',
    $content$
# O que conferir na DCTFWeb antes de emitir o DARF?

## Resposta curta

Antes de emitir o DARF, a equipe precisa conferir se a DCTFWeb recebeu os débitos esperados, se há avisos ou pendências e se créditos, suspensões ou vinculações foram tratados conforme a documentação do caso. A emissão é a última etapa de uma conferência que começa na folha e nos sistemas que alimentam a declaração.

A DCTFWeb não transforma, por si só, uma base ou incidência em correta. Para órgãos públicos, empresas e demais declarantes, a obrigação e o tratamento de cada débito dependem do enquadramento, do período de apuração e das regras aplicáveis. Em dúvida, não use o DARF como teste de cálculo.

## Checklist de conferência

1. **Confirme a competência e o declarante.** Abra a declaração correspondente ao período e valide a identificação do contribuinte ou ente, antes de analisar valores.
2. **Relacione os débitos à origem.** Para cada grupo relevante, guarde o relatório da folha, os eventos eSocial ou EFD-Reinf que explicam o débito. Se houver MIT, mantenha também o arquivo ou relatório que sustentou a importação.
3. **Leia os avisos e pendências.** Uma declaração em elaboração, com inconsistência ou sem transmissão não deve ser tratada como etapa concluída. Registre qual área deve responder a cada pendência.
4. **Revise créditos e suspensões com a documentação adequada.** Compensações, parcelamentos, decisões judiciais, suspensão de exigibilidade e créditos podem mudar o valor a pagar. A conferência deve apontar o processo, a vigência e o responsável que validou o uso.
5. **Valide o detalhamento antes de gerar o documento.** Confira códigos de receita, período de apuração e valor selecionado na emissão. Quando a própria documentação oficial indicar um canal específico, siga esse fluxo e preserve o comprovante.
6. **Arquive a evidência da entrega e do pagamento.** Mantenha a declaração transmitida, o DARF emitido, o comprovante de pagamento e a conciliação com a origem. Isso permite investigar uma diferença sem depender da memória da equipe.

## O que não decidir apenas olhando a tela

Não conclua pela correção de uma incidência, compensação ou crédito apenas porque o DARF foi emitido. A aplicação de regras tributárias e previdenciárias pode depender de norma, processo administrativo ou judicial e do regime aplicável. Esse ponto exige validação do responsável técnico, jurídico, tributário ou previdenciário do caso.

## Perguntas frequentes

### A DCTFWeb sempre recebe os débitos somente do eSocial?

Não. A Receita Federal mantém documentação específica para a DCTFWeb e para o MIT, e a declaração pode reunir informações de origens previstas no seu fluxo oficial. Identifique a origem de cada débito da competência antes de comparar totais.

### Posso emitir um DARF parcial?

A documentação da DCTFWeb descreve possibilidades de emissão conforme a origem dos débitos e os códigos de receita selecionados. A escolha correta depende do débito e da situação da declaração; confirme no Manual de Orientação e com a área responsável antes de emitir.

### O que fazer se o valor não bater com a folha?

Não altere o valor final por aproximação. Compare a competência, o relatório de origem, os eventos transmitidos, possíveis retificações e créditos ou suspensões. Classifique a diferença e encaminhe o ponto a quem pode validar a regra aplicável.

## Fontes oficiais

- [Página oficial da DCTFWeb, com manual, guia rápido e perguntas e respostas](https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb)
- [Perguntas e Respostas da DCTFWeb](https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb/arquivos/perguntas-e-respostas-dctfweb-2025-09-23.pdf)
- [Documentação técnica do eSocial](https://www.gov.br/esocial/pt-br/documentacao-tecnica)

O [Curso de Departamento Pessoal Completo para Administração Pública](/cursos/curso-de-departamento-pessoal-completo-para-administracao-publica) conecta folha, eSocial, DCTFWeb/MIT, FGTS Digital e controles de evidência. Consulte a turma disponível no catálogo antes da inscrição.
    $content$,
    'Departamento Pessoal',
    '["DCTFWeb","DARF","MIT","Departamento Pessoal","obrigações acessórias","administração pública"]'::jsonb,
    'Equipe RH Cursos',
    '8 min',
    '/images/courses/departamento-pessoal-esocial.jpg',
    'DCTFWeb: checklist antes de emitir o DARF',
    'Veja o que conferir na DCTFWeb antes de emitir o DARF e quando pedir validação técnica.',
    'course-2026-dp-completo-publica'
  )
)
insert into public.post_blog (
  id, titulo, slug, resumo, conteudo, categoria, tags, autor, tempo_leitura, status, imagem_url,
  seo_titulo, seo_descricao, conteudo_formato, curso_id
)
select
  d.id, d.titulo, d.slug, d.resumo, d.conteudo, d.categoria, d.tags, d.autor, d.tempo_leitura,
  'Rascunho'::public.status_post_blog, d.imagem_url, d.seo_titulo, d.seo_descricao, 'markdown', c.id
from drafts d
left join public.curso c on c.id = d.target_curso_id and c.deleted_at is null
on conflict (slug) do nothing;
