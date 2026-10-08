# Inventário de primitivas e padrões — RH UI v3

**Versão:** `rh-identidade-g2-foundation-2026-10-08-v1`
**Escopo:** componentes compartilhados consumidos pelas 31 superfícies autorizadas
**Regra:** os defaults legados permanecem; a apresentação RH atua sob `[data-rh-ui="v3"]`

As classificações são `reusar`, `adaptar` e `criar`. “Reusar” significa que tokens e a API atuais já cobrem o destino. “Adaptar” registra uma mudança compatível feita nesta story ou uma variante aditiva consumível pelas stories de superfície. Nenhum consumidor da campanha protegida foi inventariado.

## Primitivas

| Primitiva | Decisão | Contrato v3 e compatibilidade | Evidência |
|---|---|---|---|
| accordion | reusar | Radix preserva teclado/expanded; tokens v3 alteram fonte, cor e linha | story existente |
| alert-dialog | reusar | Compõe Dialog temático; ações e API permanecem | story + teste de Dialog |
| avatar | reusar | tamanhos/fallback existentes; foto só com origem autorizada | story existente |
| badge | reusar | tons semânticos e rótulo; cor não substitui texto | story existente |
| button | adaptar | atributos internos permitem alvo ≥44 px no v3; `tertiary` mantém exceção textual; props/ref/loading/asChild intactos | story + unit |
| card | reusar | tokens v3 tornam card flat, raio 6 e sombra zero; variantes permanecem | story existente |
| checkbox | adaptar | hit area v3 de 44 px sem ampliar o desenho de 20 px; input nativo/ref intactos | story + unit |
| chip | adaptar | hit area v3 de 44 px; `aria-pressed` preservado para filtro | `chip.stories.tsx` + unit |
| dialog | adaptar | portal host temático, close 44 px, foco inicial/retorno e props atuais | story + `dialog-focus` |
| error-boundary | reusar | fallback e reset existentes; apresentação herda o wrapper quando o boundary está dentro do shell | story existente |
| form-base | reusar | layout/labels/erros continuam; tokens v3 eliminam segunda linguagem | story + units existentes |
| form-field | adaptar | Popover do multiselect usa host temático; valores controlados e descrições preservados | story + portal/unit |
| input | reusar | 44 px, label/hint/error/controlled e tokens v3 | story + units existentes |
| link | reusar | sublinhado no link primário e foco visível; sem alvo artificial dentro de frases | `link.stories.tsx` |
| progress | reusar | Radix/value e cores semânticas existentes; capacidade indefinida continua decisão do consumidor | story existente |
| select | adaptar | portal host v3 e trigger 44 px; API/teclado Radix intactos | story + portal/unit |
| skeleton | adaptar | raio v3 e animação removida em reduced motion | story existente + contrato CSS |
| switch | adaptar | alvo v3 de 44 px com trilho visual 44 × 24; role/aria-checked/ref intactos | story + unit |
| table | adaptar | props aditivas `scrollLabel`/`containerClassName` criam região rolável nomeada e focável quando necessário | story + unit |
| tabs | adaptar | variantes aditivas `segmented` e `underline`, trigger 44 px e foco visível; default segmentado preservado | story |
| textarea | reusar | label/hint/error/controlled e altura adequada | story + units existentes |
| toaster | adaptar | instância única, classe v3 por allowlist das 31 rotas, baseline em rotas desconhecidas | story + route unit |
| typography | reusar | aliases display/serif/sans apontam para Open Sans apenas no wrapper | `typography.stories.tsx` |

## Padrões

| Padrão | Decisão | Contrato v3 | Evidência |
|---|---|---|---|
| course-card | reusar | tokens produzem card editorial flat; dados continuam por props | catálogo agregado de padrões |
| feature-list-item | reusar | ícone decorativo e texto real por props | catálogo agregado de padrões |
| paper-card | adaptar por tokens | gradiente legado fica fora do v3; dentro dele resolve para superfícies branca/gelo | catálogo agregado de padrões |
| section-heading | adaptar por tokens | eyebrow, título e descrição passam a Open Sans com hierarquia preservada | catálogo agregado de padrões |
| stat-block | reusar | valor, rótulo e contexto continuam responsabilidade do consumidor | catálogo agregado de padrões |
| testimonial | adaptar por tokens | prova social com raio/elevação v3; conteúdo precisa de fonte aprovada | catálogo agregado de padrões |

## Composições das stories de superfície

`RhBrandLockup`, `PageIntro`, `InstitutionalHero`, `StatusMessage`, `DataRegion`, `MetricCard` e `SideEditor` são composições novas previstas no parecer UX. Elas serão criadas somente pelas stories 22.3–22.18 que comprovarem consumidores e contratos; esta fundação não antecipa navegação, cálculo, dados ou persistência. `FormSection` já existe como API em `form-base`.

## Consumidores autorizados por componente

O vínculo abaixo limita a adoção às 31 superfícies registradas na matriz. Uma story pode decidir não usar um componente; qualquer consumidor fora desta tabela exige revisão de escopo.

| Componente | Stories/superfícies autorizadas |
|---|---|
| accordion | 22.6 detalhe de curso; 22.8 institucional/editorial |
| alert-dialog | 22.12–22.16 módulos administrativos |
| avatar | 22.11 shell admin/portais; 22.17 aluno; 22.18 instrutor |
| badge | 22.4–22.8 público; 22.12–22.18 admin e portais |
| button | 22.3–22.18, dentro dos shells autorizados |
| card | 22.4–22.8 público; 22.13–22.18 dashboards e portais |
| checkbox | 22.5 catálogo/agenda; 22.10 pré-inscrição; 22.12–22.16 admin |
| chip | 22.5 catálogo/agenda; 22.14 leads; 22.17–22.18 portais |
| dialog | 22.7 contato; 22.12–22.16 admin |
| error-boundary | 22.3 shell público; 22.11 shell admin/portais |
| form-base | 22.7 contato; 22.9 autenticação; 22.10 pré-inscrição; 22.12–22.16 admin |
| form-field | 22.7 contato; 22.9 autenticação; 22.10 pré-inscrição; 22.12–22.16 admin |
| input | 22.5 busca; 22.7 contato; 22.9–22.10 formulários; 22.12–22.16 admin |
| link | 22.3–22.10 público/autenticação; 22.17–22.18 portais |
| progress | 22.10 pré-inscrição; 22.15 inscrições/matrículas; 22.17 aluno |
| select | 22.5 catálogo/agenda; 22.7 contato; 22.10 pré-inscrição; 22.12–22.16 admin |
| skeleton | 22.3–22.18 em estados de carregamento das superfícies autorizadas |
| switch | 22.12–22.16 configurações e editores administrativos |
| table | 22.12–22.16 admin; 22.17–22.18 portais |
| tabs | 22.6 detalhe de curso; 22.12–22.16 admin; 22.17–22.18 portais |
| textarea | 22.7 contato; 22.10 pré-inscrição; 22.12–22.16 editores admin |
| toaster | allowlist das 31 rotas autorizadas, definida pela Story 22.1 |
| typography | 22.3–22.18, dentro dos shells autorizados |
| course-card | 22.4 home; 22.5 catálogo/agenda; 22.17–22.18 portais quando houver curso real |
| feature-list-item | 22.4 home; 22.6 detalhe; 22.7 serviços |
| paper-card | 22.4 home; 22.7 serviços; 22.8 institucional/editorial |
| section-heading | 22.4–22.8 público; 22.13–22.18 admin e portais |
| stat-block | 22.13 dashboard; 22.14 leads; 22.15 inscrições/matrículas; 22.17–22.18 portais |
| testimonial | 22.4 home e 22.8 institucional, somente com origem aprovada |

## Estados e conteúdo extremo

O catálogo usa o decorator v3 por padrão e aceita `parameters.rhUi = false` para compatibilidade legada. As stories de Button, Dialog, Select, Switch, Checkbox, Input, Textarea, Table e Tabs cobrem seus estados aplicáveis; Chip, Link e Typography possuem catálogo dedicado. As revisões de superfície devem ainda confirmar 375/768/1440 px, zoom 200%, conteúdo longo e valores ausentes, pois o build do Storybook não mede layout real.

## Limites

- componentes não acessam API, sessão, store ou regra de negócio;
- nenhuma biblioteca visual foi adicionada;
- nenhum export, prop, ref, evento ou default existente foi removido;
- nenhuma fixture, captura, Axe ou baseline da LP protegida integra este inventário;
- `StatusBadge` por regex, funil, gráfico, prioridade financeira, busca global e editor lateral permanecem para as stories com domínio correspondente.
