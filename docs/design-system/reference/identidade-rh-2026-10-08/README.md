# Referência aprovada — identidade RH Cursos, 08/10/2026

Capturas congeladas das prévias pública e administrativa aprovadas visualmente pelo usuário. O [manifest.json](manifest.json) fixa proveniência e hashes. Estes arquivos são referências de design; não são o runtime da aplicação nem evidência de integração em produção.

## Telas representativas

- [Home desktop](home-preview.png) e [Home mobile](home-mobile.png).
- [Catálogo](catalog-desktop.png) e [detalhe do curso](course-desktop.png).
- [Dashboard admin](admin-preview.png) e [admin mobile](admin-mobile.png).
- [Cursos admin](admin-courses.png) e [leads](admin-leads.png).

## Análises e evidências datadas

- [Marca](brand-analysis.md), [UX público](ux-analysis.md), [UX admin](admin-ux-analysis.md).
- [QA público](qa-report.md): 63 verificações do protótipo, não da aplicação.
- [QA admin](admin-qa-report.md): 31 verificações do protótipo, não da aplicação.

Os dados administrativos são fictícios. Datas, preços, cargas, capacidade, instrutores e estados de publicação da demonstração não são fontes comerciais. A foto de equipe é uma ilustração de IA já existente no projeto. Textos editoriais e programas precisam de revisão antes de publicação.

O pacote interativo original permanece em `site_1.0/outputs/prototipo-identidade-rh-2026-10-08/`; os hashes de seus seis arquivos de código estão no manifesto. Essas cópias de relatórios preservam o contexto da revisão naquele momento: caminhos absolutos e nomes de arquivos citados por eles referem-se ao pacote original, não a uma instrução de implementação.

## Uso na implementação

Usar com o [contrato](../../DESIGN.md) e a [matriz](../../matriz-superficies-identidade-rh.md). As screenshots orientam composição e hierarquia; não justificam reduzir controles acessíveis, remover campos reais ou criar regras de negócio da demonstração. Autenticação, checkout e portais ainda exigem especificação visual na Épica 22.

Não sobrescrever esta versão. Ajuste aprovado posteriormente deve criar nova versão de referência e atualizar a vinculação da story. O gerador legado `fidelity:references` não deve utilizar esta pasta como input.
