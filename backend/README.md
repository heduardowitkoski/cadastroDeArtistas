# API do Cadastro Municipal de Artistas

A API REST em NestJS 11 usa [validação global](src/validation/configure-validation.ts). O [serviço do Supabase](src/supabase/supabase.service.ts) separa o cliente de autenticação do cliente privilegiado usado para persistir dados.

## Ambientes

Na pasta `backend/`, execute `npm ci`. Para a [demonstração](../README.md#demonstração-local), use `npm run demo`. Esse servidor escuta apenas em `127.0.0.1:3207`, substitui o Supabase por dados em memória e desabilita a configuração SMTP. O login é fictício. Não o use em um ambiente compartilhado.

Para conectar ao Supabase, crie `.env` a partir de [.env.example](.env.example) e defina `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`. Use `npm run start:dev`. A porta padrão é 3001. No Render usamos a raiz `backend/`, instalação com `npm ci`, compilação com `npm run build` e inicialização com `npm run start:prod`. O provedor informa `PORT`.

Antes de homologar, conferimos os pontos abaixo.

- As [migrações](migrations/) de perfil, Storage, vídeo e preferências de comunicação dependem das tabelas de base. Revise o schema, as políticas RLS, o bucket privado e os backups antes de aplicar cada mudança. O arquivo `supabase.sql` contém comandos destrutivos.
- A confirmação de cadastro usa um [redirecionamento fixo](src/artistas/artistas.service.ts) para o login do artista na Vercel. Confira a lista de URLs permitidas do Auth. O envio do e-mail e a aprovação da ficha são operações independentes.
- Para comunicados, confira `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_NAME`, `SMTP_FROM_EMAIL`, `COMMUNICATION_UNSUBSCRIBE_SECRET`, `API_PUBLIC_URL` e `FRONTEND_URL`. A campanha exige confirmação, consentimento prévio e no máximo 20 destinatários. Homologue com endereços controlados.
- Em [main.ts](src/main.ts), a política CORS atual também aceita origens fora da lista configurada. Revise-a antes de publicar. A autorização de cada operação fica no servidor.

## Contratos HTTP

As rotas protegidas recebem `Authorization: Bearer <token>`. **Artista** exige sessão com e-mail confirmado e ficha vinculada. **Admin** exige o papel administrativo na conta autenticada. As rotas públicas de consulta de artistas apresentam apenas aprovados.

Os códigos usuais de sucesso são 200 para GET, PUT, PATCH e DELETE e 201 para POST. A interface deve tratar 400 para entrada inválida, 401 para sessão ausente ou inválida, 403 para permissão insuficiente, 404 para recurso ausente, 409 para conflito, 429 para limite de requisições e 503 para falha de dependência.

### Cadastro, catálogo e gestão

| Método e caminho | Acesso | Entrada | Resposta | RF |
| --- | --- | --- | --- | --- |
| `POST /artistas` | Público | `CreateArtistaDto` | ID, estado pendente e situação da confirmação | 01, 02 |
| `POST /artistas/com-midias` | Público | Multipart com `dados` em JSON e arquivos | Cadastro e resultado das mídias | 01–03 |
| `GET /artistas/aprovados` | Público | — | Lista pública para busca e filtros | 04, 06 |
| `GET /artistas/:id` | Público | ID | Perfil, mídias e agenda pública | 05 |
| `GET /artistas/:id/arquivos/:mediaId` | Público | ID e UUID, opções `thumbnail` e `download` | Arquivo permitido | 03, 05 |
| `POST /artistas/:id/visualizacoes` | Público | `session_id` | Registro da visita por sessão | 05 |
| `GET /artistas/me` | Artista | Sessão | Ficha própria e links temporários | 07, 09 |
| `PUT /artistas/me` | Artista | `SelfUpdateArtistaDto` | Ficha pendente de nova análise | 07, 09 |
| `GET /artistas` | Admin | — | Fichas para análise | 07 |
| `PATCH /artistas/:id/status` | Admin | `UpdateStatusDto` | Ficha com novo estado | 08, 10 |
| `PUT /artistas/:id` | Admin | `UpdateArtistaDto` | Ficha editada | 09 |
| `DELETE /artistas/:id` | Admin | ID | Confirmação da exclusão | 10 |

### Mídias e eventos

Nos caminhos abaixo, o prefixo é `/artistas`. Os envios multipart aceitam `photo`, `gallery`, `portfolio` e `video`. O limite é 10 MB por arquivo, com uma foto, oito imagens de galeria, um PDF e um vídeo MP4 ou WebM por ficha.

| Método e caminho | Acesso | Entrada | Resposta | RF |
| --- | --- | --- | --- | --- |
| `POST /me/midias` e `DELETE /me/midias/:mediaId` | Artista | Arquivos ou UUID | Inclusão ou remoção, com nova revisão | 03, 09 |
| `GET /:id/midias` | Admin | ID | Lista de mídias | 03, 07 |
| `GET /:id/midias/:mediaId/conteudo` | Admin | ID e UUID | Arquivo para revisão | 03, 07 |
| `POST /:id/midias` e `DELETE /:id/midias/:mediaId` | Admin | Arquivos ou UUID | Resultado da operação | 03, 09 |
| `POST /manutencao/limpeza-midias` | Admin | — | Resultado da limpeza pendente | 10 |
| `GET /:id/eventos` | Admin | ID | Agenda da ficha | 05, 07 |
| `POST /:id/eventos` e `PUT /:id/eventos/:eventId` | Admin | `ArtistEventDto` | Evento salvo | 05, 09 |
| `DELETE /:id/eventos/:eventId` | Admin | Identificadores | Remoção do evento | 05, 09 |

### Avaliações e comunicação

| Método e caminho | Acesso | Entrada | Resposta | RF |
| --- | --- | --- | --- | --- |
| `POST /feedbacks` | Público | `CreateFeedbackDto` | Avaliação enviada | 11 |
| `GET /feedbacks` | Admin | — | Lista privada de avaliações | 07, 11 |
| `DELETE /feedbacks/:id` | Admin | ID | Confirmação da exclusão | 07, 11 |
| `GET /admin/comunicacao/status` | Admin | — | Configuração e número de inscritos | 07 |
| `POST /admin/comunicacao/email` | Admin | `SendCommunicationDto` | Resultado da campanha | 07 |
| `POST /comunicacao/unsubscribe` | Link assinado | Parâmetro `token` | Cancelamento da inscrição | — |

Consulte os controladores de [cadastro](src/artistas/artistas.controller.ts), [perfil e mídias](src/artistas/profile/artist-profile.controller.ts), [feedback](src/feedback/feedback.controller.ts) e [comunicação](src/communication/communication.controller.ts).

## Verificação

Usamos `npm run lint:check` para inspecionar o código sem modificá-lo. `npm run lint` aplica correções automáticas. Para conferir a tipagem, execute `npx tsc --noEmit -p tsconfig.json`. Os [comandos de teste e build](../README.md#verificações) e o [guia de revisão](CONTRIBUTING.md) completam a verificação.
