# LP Raio-X — marca institucional

**Status:** Ready for review

Como visitante da LP, quero reconhecer a marca oficial da RH Cursos no cabeçalho, na apresentação da especialista e no rodapé.

## Critérios de aceite

- [x] Usar a mesma imagem institucional presente no cabeçalho do site, preservando nomes acessíveis e âncoras.
- [x] Dimensionar a marca sem deformação em desktop e celular, com estilos restritos à LP.
- [x] Evitar colisão do atalho flutuante do WhatsApp com o controle de preferências de métricas.
- [ ] Validar os links de WhatsApp e a apresentação móvel em produção.
- [ ] Revisar e publicar a alteração.

## Arquivos

- `app/lp/raio-x-do-esocial/raio-x-page.tsx`
- `app/lp/raio-x-do-esocial/raio-x.css`
- `docs/stories/2026-12-16-lp-raio-x-logo-institucional.md`

## Evidências locais

Teste Playwright com viewport 320×844 e 390×844 e métricas ativadas: três logos carregadas; sem rolagem horizontal; controle de preferências e atalho do WhatsApp sem sobreposição após recusa. Testes unitários da LP: 2/2.
