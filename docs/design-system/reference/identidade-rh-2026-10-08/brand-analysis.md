# RH Cursos — leitura da identidade impressa para o protótipo web

Análise visual de arquivos locais em 08/10/2026. Direção avaliada com a skill ECC frontend-design-direction. Originais preservados. As cores abaixo foram amostradas em imagens raster, não extraídas de um manual cromático oficial.

## Direção recomendada

**Institucional contemporâneo, técnico e humano.** A navegação precisa mostrar rapidamente cursos, área de conhecimento e modalidade; a marca comunica confiança por azul petróleo, tipografia legível e espaço em branco. O detalhe memorável será a geometria de conexão: um arco fino inspirado no horizonte do logotipo e uma faixa discreta de pontos cianos inspirada nas apostilas.

- Cabeçalho branco com assinatura horizontal existente, menu compacto e ação principal azul.
- Hero com fundo petróleo, texto branco, foto real de capacitação em recorte angular e pequenos pontos cianos; título preciso sobre formação profissional em RH/DP.
- Catálogo sobre fundo claro, informações de curso visíveis e filtros simples; bordas finas, cantos discretos e pouca sombra.
- Seção corporativa recupera a fotografia e o azul do banner; rodapé petróleo encerra a identidade.
- Padrões triangulares/hexagonais em baixa opacidade e somente nas áreas institucionais. O catálogo permanece quieto para leitura.
- Azul escuro em links e botões. Ciano funciona como detalhe ou texto sobre petróleo, nunca como texto pequeno sobre branco.

## Evidências visuais

Base: `/Users/pedroaugusto/Library/CloudStorage/Dropbox/RH CURSOS/Materiais Impressos/`.

| Fonte local | Elementos observados | Tradução web |
| --- | --- | --- |
| Novo Material/LOGOTIPO_RH/Apresentação Básica_LogotipoRH/Press_RH_02.jpg | Descrição do arco como ponte de conexão, cortes abertos como expansão/caminho e lateral do H como numeral 1; foto azul com divisão diagonal | Arco leve como separador institucional; recorte angular no hero |
| Novo Material/LOGOTIPO_RH/Apresentação Básica_LogotipoRH/Press_RH_03.jpg | R em azul/ciano, H cinza; assinatura vertical e horizontal | Assinatura horizontal no cabeçalho, marca vertical em áreas amplas |
| Novo Material/LOGOTIPO_RH/Apresentação Básica_LogotipoRH/Press_RH_04.jpg | Variações cinza, preta e branca; aplicações positivas e negativas | Preservar desenho e proporção; versão negativa nos fundos escuros |
| Novo Material/Ai_ORIGINAIS/1x/Artboard 1capa.png | Fundo petróleo com luz azul, marca branca e onda de pontos cianos | Hero/footer petróleo com pontos localizados |
| Novo Material/PDF_Impressos/CAPA E CONTRA CAPA APOSTILAS_A4_AZUL.pdf | Mesma onda de pontos com variação de azul devido ao arquivo PDF | Priorizar lógica visual, evitar reproduzir gradiente em cada componente |
| Novo Material/PDF_Impressos/banner.jpg | Foto corporativa em grande hexágono e campos azuis com hexágonos claros | Foto institucional em recorte angular; padrão apenas como detalhe |
| Novo Material/PDF_Impressos/CAPA E CONTRA CAPA PORTFOLIO_A4.pdf | Pessoas, tecnologia e padrão triangular quase branco | Contexto humano e fundos de leitura claros |
| Novo Material/PDF_Impressos/Business Card_ESTER_9X5cm.pdf | Marca horizontal, fundo triangular claro e muito respiro | Cabeçalho limpo e áreas editoriais com hierarquia |
| Novo Material/PDF_Impressos/CERTIFICADO RHCURSOS_20X30cm.pdf | Faixa geométrica azul à esquerda, conteúdo branco e tipografia cerimonial | Aproveitar divisão de campos; manter tipografia cerimonial restrita ao certificado |

## Tokens cromáticos sugeridos

| Token | Valor | Evidência e uso |
| --- | --- | --- |
| brand-blue | #115D82 | Cor predominante de Logo/logo_vertical_480x480_azul.png; links/botões |
| brand-ink | #052C41 | Cor predominante da capa PNG da apostila; hero/rodapé |
| brand-cyan | #00B7F1 | Pontos da capa PNG; detalhe/foco visual |
| brand-gray | #909294 | H na assinatura Logo/logoHorizontal_800X600.png; apenas marca e decoração |
| text-secondary | #6C6D6F | Assinatura no mesmo logo; texto secundário |
| surface | #FFFFFF | Presente nos timbrados, cartões e certificados |
| surface-muted | #F3F8FA | Proposta web inspirada no padrão claro do portfólio; não é cor oficial extraída |

Contrastes calculados entre cores sólidas: azul/branco 7,21:1; petróleo/branco 14,55:1; cinza secundário/branco 5,18:1; ciano/petróleo 6,27:1; ciano/branco 2,32:1. Não usar branco em botão ciano nem ciano como texto pequeno sobre branco.

## Tipografia

Há seis arquivos **Sansation** em `Novo Material/LOGOTIPO_RH/FONT LOGOTIPO/` e família **Open Sans** em `Novo Material/FONTES/open-sans/`, acompanhada de `Apache License.txt`. Sansation está vinculada ao pacote do logotipo; não se deve reconstruir o símbolo como texto. Para o protótipo, **Open Sans** local regular/semibold/bold é a escolha de maior continuidade com os impressos e boa leitura. Sansation pode ser reservada aos títulos institucionais curtos. A pasta também contém Gotham; sua mera presença não demonstra licença de incorporação web.

## Divergências que precisam de decisão antes de implementação definitiva

- A apresentação básica usa **CURSOS E TREINAMENTOS EMPRESARIAIS**.
- Banner, cartão e portfólio usam **CURSOS E TREINAMENTO EMPRESARIAL**.
- O PNG horizontal usa **CURSOS E TREINAMENTO EMPRESARIAL**; os PNGs verticais da pasta Logo usam **CURSOS E SOLUÇÕES EMPRESARIAL**.
- O selo circular da pasta Logo é azul #0F75BC, distinto do petróleo/ciano dos impressos. Não misturar selo circular e assinatura horizontal na mesma hierarquia.
- O nome do arquivo “new” não basta para confirmar a marca aprovada mais atual. O protótipo pode selecionar uma aplicação existente e registrar a fonte; a implementação definitiva precisa padronizar a assinatura escolhida.
- Telefones, endereços, emails e redes nos impressos são referências históricas. Não copiá-los para uma experiência funcional sem validação atual.

## Limites do protótipo

É uma interpretação dos documentos fornecidos, sem pesquisa de mercado ou entrevista. Não reescreve a identidade oficial e não presume catálogo, turmas ou dados de contato atuais. Fotos corporativas dos impressos são evidência visual; uma futura publicação deve preferir fotos próprias dos treinamentos.
