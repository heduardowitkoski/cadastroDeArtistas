# Interface do Cadastro Municipal de Artistas

A aplicação usa React 19, React Router 7, TypeScript, Vite 8 e CSS. O [mapa de rotas](src/App.tsx) reúne o catálogo, a inscrição, o perfil, a área de edição e o painel administrativo.

## Execução

Na pasta `frontend/`, execute `npm ci`. Para a apresentação, inicie também a API conforme o [roteiro de demonstração](../README.md#demonstração-local). Use `npm run demo` e abra `http://127.0.0.1:5187`. A configuração de teste em [quality-vite.config.mjs](test/quality-vite.config.mjs) aponta a API e o Auth para a simulação local e ignora os arquivos de ambiente.

## Ambientes

| Comando | Destino |
| --- | --- |
| `npm run dev` | API em `http://localhost:3001` e Supabase Auth definido no `.env` |
| `npm run build` | Gera `dist/` com a API fixa em `https://cadastro-artistas-api-matheus.onrender.com` |
| `npm run preview` | Serve o build gerado, inclusive o destino remoto da API |

O [cliente de autenticação](src/lib/supabase.ts) usa `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Há valores públicos de reserva no código. Preencha ambos antes de usar outro projeto. Em [apiConfig.ts](src/lib/apiConfig.ts), `VITE_API_URL` permanece ignorada durante a transição de ambiente. Revise esse ponto antes da publicação institucional. Para Vercel, a raiz é `frontend/`, a saída é `dist/` e [vercel.json](vercel.json) permite recarregar rotas da SPA.

## Fluxos e testes

A inscrição envia JSON a `POST /artistas` ou multipart a `POST /artistas/com-midias`. A edição usa a sessão do artista e `/artistas/me`. A [referência HTTP](../backend/README.md) descreve os dados, permissões e respostas. Se o envio falhar, confira a mensagem exibida antes de repetir o cadastro.

Na pasta da interface, usamos `npm run lint`, `npx tsc -b --noEmit`, `npm test` e `npm run build`. Para revisar uma tela, seguimos o [guia da interface](CONTRIBUTING.md).
