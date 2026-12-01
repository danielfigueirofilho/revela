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

### TypeScript 7 e as ferramentas que ainda usam o 6

O `tsc` de cada pacote é o TypeScript 7, instalado como `@typescript/native`. O nome `typescript` aponta para `@typescript/typescript6`, porque o typescript-eslint ainda importa a API do TypeScript 6. Quando o typescript-eslint suportar o 7, basta trocar o alias.

O app usa ESLint 9 porque o `eslint-config-expo` depende do `eslint-plugin-react`, que ainda não roda no ESLint 10. Os pacotes já usam o ESLint 10.
