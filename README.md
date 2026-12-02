# Revela!

Jogo bíblico de adivinhação por dicas, jogado por equipes num único celular. O vocabulário do jogo está em [`GLOSSARY.md`](GLOSSARY.md) e as decisões em [`docs/adr/`](docs/adr/).

## Estrutura

Monorepo com pnpm workspaces e Turborepo.

| Pasta              | Pacote            | O que tem                                                                  |
| ------------------ | ----------------- | -------------------------------------------------------------------------- |
| `apps/app`         | `@revela/app`     | O app: Expo, Expo Router e Zustand. Roda na web.                           |
| `packages/core`    | `@revela/core`    | O motor do jogo: um reducer puro `(estado, ação) => estado`, sem React.    |
| `packages/content` | `@revela/content` | As cartas.                                                                 |
| `packages/config`  | `@revela/config`  | Flags (`anuncios`, `modoPago`, desligadas) e os providers de anúncio e compra. |

O app depende dos três pacotes, e nenhum pacote depende do app. Os pacotes exportam o código TypeScript direto, sem build.

## Rodar localmente

Requer Node 24 (veja `.nvmrc`) e pnpm.

```sh
pnpm install
pnpm --filter @revela/app web
```

O app abre em http://localhost:8081.

## Checks

Os mesmos que o CI roda:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm build` gera o site estático do app em `apps/app/dist`.

## PWA e publicação

O app web é um PWA: dá para instalar na tela inicial do celular pelo navegador e jogar sem internet depois da primeira visita.

- **Manifest e ícones** ficam em `apps/app/public/` (`manifest.json`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`). O desenho-fonte dos ícones é `apps/app/assets/pwa/icone.svg`.
- **Service worker**: o build do app roda `expo export` e depois o Workbox (`apps/app/workbox-config.js`), que gera `dist/sw.js` com todo o app em precache. O app só registra o service worker no build de produção, nunca no `expo start`.

Para testar o PWA localmente, sirva o build:

```sh
pnpm --filter @revela/app build
pnpm dlx serve -s apps/app/dist -l 4173
```

Abra http://localhost:4173 uma vez, pare o servidor e recarregue: o app continua abrindo e jogando a partir do cache.

Uma versão nova publicada só assume quando o app é fechado e aberto de novo, para um deploy não trocar os arquivos no meio de uma rodada.

### Vercel

O site é publicado na Vercel a partir da `main`. A configuração está em [`vercel.json`](vercel.json), na raiz do repo:

- instala e builda com `corepack pnpm`, para usar a mesma versão do pnpm do `packageManager`;
- builda pelo turbo (`turbo run build --filter=@revela/app...`), que valida o conteúdo (`@revela/content`) antes do build do app;
- publica `apps/app/dist`;
- manda qualquer rota para o `index.html` (SPA), menos os arquivos do bundle em `/_expo/`, e impede que o `sw.js` fique em cache no navegador.

Para criar o projeto (uma vez só): em vercel.com, **Add New → Project**, importe este repositório do GitHub e deixe o **Root Directory** na raiz. Não é preciso mudar mais nada: o `vercel.json` define o build. A partir daí, cada push na `main` publica em produção, e cada PR ganha um deploy de preview.

**Site:** _a definir no primeiro deploy (Vercel → projeto → Domains)._

### TypeScript 7 e as ferramentas que ainda usam o 6

O `tsc` de cada pacote é o TypeScript 7, instalado como `@typescript/native`. O nome `typescript` aponta para `@typescript/typescript6`, porque o typescript-eslint ainda importa a API do TypeScript 6. Quando o typescript-eslint suportar o 7, basta trocar o alias.

O app usa ESLint 9 porque o `eslint-config-expo` depende do `eslint-plugin-react`, que ainda não roda no ESLint 10. Os pacotes já usam o ESLint 10.
