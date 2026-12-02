# Projetos — cadastro, mídias, links e currículo

Guia para adicionar um projeto, trocar mídias e links e atualizar o currículo. Nenhum componente precisa ser alterado: o card, a opção de filtro, a página de detalhes (`/projetos/<slug>`), a página gerada no build e a entrada no sitemap saem dos dados.

## Onde ficam os dados

| Arquivo (em `frontend/`) | Conteúdo |
| --- | --- |
| `src/app/core/data/projects.data.ts` | Lista `PORTFOLIO_PROJECTS`, um objeto por projeto |
| `src/app/core/data/technologies.data.ts` | Registro de tecnologias: id normalizado → rótulo exibido |
| `src/app/core/data/portfolio.data.ts` | Perfil, experiências, formação, competências e currículo |
| `src/app/core/models/portfolio.model.ts` | Tipos (`PortfolioProject`, `ProjectMedia`, `ProjectLink`, `CaseStudy`) |
| `public/` | Arquivos servidos como estão: `public/assets/x.webp` fica em `/assets/x.webp` |

## Cadastrar um projeto

1. Se o projeto usa uma tecnologia que ainda não está em `technologies.data.ts`, registre o id uma vez, por exemplo `docker: { label: 'Docker' }`.
2. Adicione um objeto em `PORTFOLIO_PROJECTS` com `publication: 'draft'` enquanto o conteúdo não estiver pronto. O modelo completo está em [`examples/project.future.example.json`](examples/project.future.example.json); ele serve só de referência e não é importado pelo site.
3. Para publicar, troque para `publication: 'published'` e faça as [verificações](#conferir-antes-de-publicar).

### Campos

| Campo | Obrigatório | Observação |
| --- | --- | --- |
| `id` | sim | Identificador interno único. |
| `slug` | sim | Único e estável: é a URL `/projetos/<slug>`. Use minúsculas e hífens. Trocar o slug quebra links já compartilhados. |
| `title` | sim | Nome do projeto. |
| `summary` | sim | Uma ou duas frases. Também é a descrição da página e da prévia de compartilhamento. |
| `year` | não | Omita se não souber. |
| `category` | sim | `web`, `mobile` ou `fullstack`. |
| `publication` | sim | `draft` ou `published`. |
| `stage` | não | `in-progress`, `completed` ou `maintained`, só quando a situação for conhecida. |
| `featured` | sim | `true` coloca o card no grupo de destaques. |
| `order` | sim | Ordem de exibição, do menor para o maior. |
| `technologies` | sim | Ids de `technologies.data.ts` exibidos no card e no detalhe. |
| `primaryTechnologies` | sim | Parte de `technologies` usada pelo filtro. Cada id vira uma opção de filtro enquanto houver projeto publicado com ele. |
| `media` | sim, pode ser `[]` | Imagens e vídeos (ver [Mídias](#mídias)). A primeira imagem é a prévia do card. |
| `links` | sim, pode ser `[]` | Ver [Links](#links). |
| `caseStudy` | não | `problem`, `contribution`, `solution`, `decisions`, `challenges`, `outcome`. Blocos ausentes não aparecem. |

Sem informação confiável, omita o campo. Não invente métricas, resultados, datas ou links.

### Rascunho não é sigilo

Um rascunho não aparece em cards, filtros, páginas geradas, sitemap nem metadados, e `/projetos/<slug-do-rascunho>` mostra a página de não encontrado. Mas os dados de todos os projetos vão no JavaScript enviado ao navegador. Não coloque em um rascunho nada que não possa ser público.

## Mídias

Guarde os arquivos de cada projeto em `public/assets/projects/<slug>/`.

**Imagem**

```ts
{
  id: 'meu-projeto-tela-inicial',
  kind: 'image',
  origin: 'real',
  src: '/assets/projects/meu-projeto/tela-inicial.webp',
  alt: 'O que a imagem mostra, para quem não pode vê-la.',
  width: 1600,
  height: 1000,
  caption: 'Tela inicial do projeto.',
}
```

- `width` e `height` são as dimensões reais do arquivo; o quadro reserva o espaço e evita deslocamento de layout. O quadro tem proporção 16:10 e recorta o excedente.
- Use `origin: 'illustrative'` para qualquer imagem que não seja uma captura do projeto. O card mostra o selo "Ilustrativa" e a legenda deve dizer que é ilustrativa.
- Formato sugerido: WebP. Imagens fora da primeira tela já carregam de forma tardia.

**Vídeo**

```ts
{
  id: 'meu-projeto-demo',
  kind: 'video',
  origin: 'real',
  src: '/assets/projects/meu-projeto/demo.webm',
  poster: '/assets/projects/meu-projeto/demo-poster.webp',
  title: 'Demonstração do fluxo principal',
  caption: 'Vídeo — fluxo principal do projeto.',
  transcript: 'Descrição do que acontece no vídeo, do início ao fim.',
  mimeType: 'video/webm',
}
```

- O vídeo só aparece na página de detalhes, com controles, sem reprodução automática e sem pré-carregamento. O `transcript` fica em "Descrição do vídeo".
- O pôster é obrigatório: é o que aparece antes de o vídeo ser reproduzido.

### Trocar uma prévia ilustrativa por uma captura real

1. Salve a captura em `public/assets/projects/<slug>/`.
2. No projeto, substitua a chamada `illustrativePreview(...)` por um objeto de imagem com `origin: 'real'`, `src`, `alt`, `width`, `height` e uma legenda própria.
3. Apague a prévia antiga em `public/assets/project-examples/` se nada mais a usar.

## Links

```ts
{ kind: 'repository', label: 'Código', href: 'https://github.com/<usuario>/<repositorio>' }
{ kind: 'live', label: 'Ver online', href: 'https://<endereco-publicado>' }
{ kind: 'example', label: 'Ver demonstração de exemplo', href: '/#arquitetura' }
```

- `repository` e `live`: endereços externos reais, abertos em nova aba. Sem destino, não crie o link (nunca `href="#"`).
- `example`: caminho interno começando com `/`, opcionalmente com `#âncora`, navegado pelo roteador.

## Currículo

O PDF fica em `public/assets/cv/gabriel-duarte-curriculo.pdf` e é configurado em `portfolio.data.ts`:

```ts
resume: {
  url: '/assets/cv/gabriel-duarte-curriculo.pdf',
  downloadName: 'Gabriel-Duarte-Curriculo.pdf',
},
```

- **Atualizar**: substitua o arquivo mantendo o mesmo nome, ou aponte `url` para o novo arquivo.
- **Remover**: `url: null`. Somem o link "Currículo" da navegação e os botões de download do hero e do contato; o hero passa a mostrar "Ver experiência".
- Tudo o que está no PDF fica público, inclusive telefone e e-mail.

## Conferir antes de publicar

Dentro de `frontend/`:

1. `npm test`: testes de publicação de projetos e da simulação de arquitetura.
2. `npm run build`: o log deve mostrar `Prerendered N static routes` (início + um por projeto publicado) e `sitemap.xml (N URLs)`.
3. Confira `dist/frontend/browser/projetos/` (uma pasta por projeto publicado, nenhuma de rascunho) e `dist/frontend/browser/sitemap.xml`.
4. `npm start`, abra `/projetos/<slug>` e use o filtro da seção Projetos.

Na Vercel, cada push em uma branch que não é a de produção gera uma URL de prévia: use-a para testar a recarga direta das páginas antes de levar a mudança para a `master`.
