# Cadastro Municipal de Artistas de Bagé

## Documentação de continuidade do projeto — PE-II

**Versão documental:** 12 de dezembro de 2026  
**Unidade:** Universidade Federal do Pampa (UNIPAMPA), Campus Bagé  
**Curso:** Engenharia de Computação  
**Projeto institucional:** Cadastro Municipal de Artistas  
**Entidade demandante/parceira indicada no projeto:** Conselho Municipal de Políticas Culturais de Bagé (CMPC)

> Este documento orienta a continuidade do sistema por novas equipes. Registra o estado conferido no repositório nesta data e distingue implementação em código, evidência histórica e operação ainda não verificada. Não substitui os documentos de requisitos e testes anexados ao PDF final.

## 1. Identificação da equipe

Para esta entrega, a equipe discente responsável foi atualizada conforme solicitação do grupo. A coordenação acadêmica permanece identificada separadamente.

| Equipe discente | Vínculo |
|---|---|
| Matheus Fagundes de Oliveira | Discente |
| Thalys Lemos Correa | Discente |

| Coordenação | Vínculo |
|---|---|
| Leonardo Bidese de Pinho | Coordenador |
| Carlos Michel Betemps | Co-coordenador |

Os nomes da equipe e da coordenação aparecem na capa e na identificação inicial do PDF. E-mails pessoais foram omitidos por não serem necessários à identificação acadêmica.

## 2. Resumo e objetivo

O sistema oferece um canal web para artistas de Bagé criarem um cadastro e apresentarem sua atuação e portfólio. O público consulta perfis aprovados; gestores autorizados analisam cadastros e administram o catálogo. O sistema também recebe feedback sobre a plataforma.

O projeto busca centralizar a divulgação de talentos locais e apoiar a consulta da comunidade e o planejamento cultural. O cadastro não deve ser entendido como garantia de contratação, disponibilidade ou validação profissional.

## 3. Escopo funcional observado no código

### Público

- Catálogo público e busca/filtros de artistas aprovados.
- Perfil público em `/artistas/:id`, com dados de divulgação e mídias autorizadas.
- Cadastro de artista em `/cadastrar`.
- Páginas informativas em `/como-funciona` e formulário de feedback em `/feedback`.

### Artista autenticado

- Login em `/artista/login` e edição do próprio cadastro em `/artista/editar`.
- A API implementa leitura e edição do perfil próprio usando a sessão validada pelo Supabase e o e-mail confirmado da conta.
- Alterações de perfil/mídia retornam o cadastro para análise, segundo as regras documentadas no código.
- O aceite do termo de tratamento de dados aparece no fluxo de cadastro e o PDF está publicado em `frontend/public/documentos/`. O registro desse aceite em coluna/API do banco não foi confirmado; a documentação de código descreve validação no front-end.

### Administração

- Login administrativo em `/admin/login` e painel protegido em `/admin`.
- A API distingue usuário autenticado de administrador por `app_metadata.role === 'admin'` em `AdminGuard`.
- Operações administrativas incluem consulta de cadastros, alteração de status, edição e exclusão. Os endpoints protegidos usam `AdminOnly`.

### Comunicação por e-mail

A interface da Central de Comunicação em Massa não aparece na navegação principal por decisão do grupo. O código ainda contém uma página/componente e endpoints administrativos de e-mail, mas o envio real não está homologado: requer consentimento armazenado no banco, migration correspondente e SMTP configurado no servidor. As variáveis presentes em `.env.example` são somente nomes de configuração; não há credenciais neste documento. Não existe integração oficial de WhatsApp no escopo operacional.

## 4. Arquitetura e tecnologias

| Camada | Tecnologia observada | Diretório |
|---|---|---|
| Aplicação web | React, TypeScript, Vite, React Router e CSS | `frontend/` |
| API REST | NestJS, TypeScript, validação por DTOs | `backend/` |
| Identidade e banco | Supabase Auth e PostgreSQL via Supabase JS | configuração externa + clientes no front/back |
| Arquivos | Supabase Storage; preparação/validação de mídia no backend | `backend/src/artistas/profile/` |
| Referência visual | Projeto/protótipo separado | `figma/` |
| Hospedagem declarada pelo projeto | Front-end Vercel; API Render; banco/Auth/Storage Supabase | configuração nas plataformas |

As dependências e versões exatas devem ser consultadas nos `package.json` e lockfiles do branch usado para a entrega. O repositório é a fonte para o estado do código; a configuração real das plataformas e do banco não é versionada.

### Rotas principais da API

| Método e rota | Acesso previsto no código | Finalidade |
|---|---|---|
| `GET /artistas/aprovados` | Público | Lista de artistas aprovados |
| `GET /artistas/:id` | Público | Perfil público e mídias do artista |
| `POST /artistas/com-midias` | Público, com limite de escrita | Cadastro e envio multipart das mídias |
| `GET /artistas` | Administrador | Lista administrativa |
| `PATCH /artistas/:id/status` | Administrador | Alteração de situação |
| `PUT /artistas/:id` | Administrador | Edição administrativa |
| `DELETE /artistas/:id` | Administrador | Exclusão administrativa |
| `GET /artistas/me` | Sessão Supabase válida + e-mail confirmado | Leitura do perfil próprio |
| `PUT /artistas/me` | Sessão Supabase válida + e-mail confirmado | Edição do perfil próprio |
| `POST /artistas/me/midias` | Sessão Supabase válida + e-mail confirmado | Envio de mídias próprias |
| `DELETE /artistas/me/midias/:mediaId` | Sessão Supabase válida + e-mail confirmado | Remoção de mídia própria |
| `POST /feedbacks` | Público | Envio de feedback |
| `GET /feedbacks`, `DELETE /feedbacks/:id` | Administrador | Gestão de feedbacks |

Esta lista resume os controllers localizados; não substitui a leitura dos DTOs, guards e serviços antes de mudar contratos. Não copiar dados privados para telas públicas. O catálogo público deve usar somente os campos autorizados pela projeção pública.

## 5. Mídias e limites

O código do backend define limite de 10 MiB por arquivo. Para vídeo, a validação exige MP4 ou WebM, extensão e assinatura/mime compatíveis. Também são aceitos foto, até oito imagens de galeria e um PDF de portfólio, sujeitos às validações implementadas em `media-validation.ts`.

Os arquivos passam por preparação no backend e são associados ao artista no Storage. A configuração de bucket, políticas RLS, migrations e comportamento do ambiente publicado precisa ser confirmada no Supabase antes de uma nova alteração. Os códigos SQL em `backend/supabase.sql` são bootstrap histórico e podem ser destrutivos: **não executar em um banco existente**.

## 6. Configuração para desenvolvimento

> **Nota de manutenção de 16/12/2026.** A demonstração com serviços locais, os comandos de teste atualizados e a correção da autoedição estão no [README](../../README.md) e no [registro técnico](../../DOCUMENTACAO_PROJETO.md). Para a instalação integrada descrita abaixo, preencha os dois arquivos de ambiente antes de iniciar os servidores. Preserve arquivos locais já existentes.

### Pré-requisitos

- Node.js compatível com os campos `engines`/lockfiles e npm.
- Acesso aprovado a um projeto Supabase de desenvolvimento/testes.
- Variáveis locais preenchidas a partir dos arquivos `.env.example`; nunca commitar `.env`.

### Instalação

Na raiz do repositório, abra dois terminais:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run start:dev
```

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Preencha os arquivos `.env` apenas localmente. No backend, a chave privilegiada do Supabase (`SUPABASE_SECRET_KEY`) pode existir somente no servidor. No front-end, use somente URL e chave publicável (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). Nunca coloque segredos em variáveis `VITE_`.

Para comandos de verificação, consulte os scripts definidos nos manifests. O lint do backend usa `--fix`; para uma inspeção sem alterações, execute ESLint sem a opção de correção automática. Esta documentação não executou os testes da aplicação.

## 7. Banco de dados, migrations e publicação

As migrations incrementais ficam em `backend/migrations/`. Antes de aplicá-las, a próxima equipe deve:

1. Confirmar qual projeto Supabase é desenvolvimento, homologação ou produção.
2. Consultar o schema atual e comparar com cada migration, sem expor linhas ou dados pessoais.
3. Conferir políticas de Storage/RLS com alguém autorizado a administrar o banco.
4. Fazer backup/exportação conforme o processo institucional.
5. Aplicar uma migration por vez, registrar data, ambiente e resultado, e validar os fluxos afetados.

Não reaplicar SQL só porque existe no repositório. Não executar o bootstrap `backend/supabase.sql` em banco existente. Os registros de status das migrations nos relatórios antigos não são uniformes; a situação de produção não foi verificada nesta elaboração.

O front-end e a API são publicados separadamente. Os valores de Vercel, Render, Supabase, domínio e secrets devem ser mantidos nos painéis de cada serviço e em canais seguros. A documentação não contém tokens, senhas, chaves, registros de artistas ou credenciais administrativas.

## 8. Segurança e privacidade

- Autorização administrativa deve ser verificada no servidor; a proteção visual de rota no navegador não substitui o guard.
- Contas comuns não podem receber `app_metadata.role=admin` por entrada pública. A atribuição deve ser feita por pessoa autorizada, com trilha e credencial segura.
- `SUPABASE_SECRET_KEY`, tokens de sessão, senhas e dados como CPF/CNPJ nunca devem ir para o front-end, README, screenshots públicos ou commits.
- Repositório deve conter `.env.example`, nunca `.env` real; revisar histórico Git antes de publicar e rotacionar qualquer segredo que já tenha sido exposto.
- A política de acesso do Storage deve limitar leitura/escrita conforme o fluxo. Confirmar acesso anônimo e autenticado diretamente no ambiente antes de declarar RLS homologado.
- O aceite do termo LGPD é obrigatório na interface atual, mas a persistência do aceite não foi confirmada. Tratar isso como pendência antes de prometer comprovação auditável do consentimento.
- Feedbacks são conteúdo administrativo e não devem ser exibidos no catálogo.

## 9. Testes e evidências

O PDF anexado de Testes e Validação conserva cenários e resultados da etapa anterior. O repositório também contém relatórios de auditoria/testes em `docs/output/`, com datas, mocks e limitações próprias. Esses resultados são evidência histórica e não equivalem, por si só, a uma homologação integral do ambiente atual.

Nesta tarefa de documentação, não foram executados testes de front-end/back-end, integração com banco, upload em produção, envio de e-mail ou E2E. O estado das migrations e dos serviços publicados também não foi consultado. Portanto, nenhum desses itens é declarado aprovado nesta versão do documento.

Antes da entrega operacional, recomenda-se percorrer com dados de teste: cadastro e confirmação de e-mail; login/artista e autoedição; upload e remoção de foto, PDF, galeria e vídeo; revisão/aprovação e perfil público; login administrativo com verificação de acesso negativo de conta comum; feedback; e recuperação de acesso. Usar contas/dados autorizados e remover apenas fixtures criadas para o teste.

## 10. Acessibilidade

`ACESSIBILIDADE.md` registra implementações e limitações de auditoria. WCAG 2.1 AA é uma meta, não uma certificação integral. Consulte também `design-qa.md` e as evidências datadas em `docs/output/`.

## 11. Estrutura do repositório e documentação de referência

| Caminho | Conteúdo |
|---|---|
| `frontend/` | SPA React, páginas, estilos, testes e configuração de publicação |
| `backend/` | API NestJS, guards, DTOs, serviços, migrations e testes |
| `backend/migrations/` | Migrations incrementais; revisar antes de aplicar |
| `figma/` | Protótipo/referência visual, separado do aplicativo publicado |
| `DOCUMENTACAO_PROJETO.md` | Histórico de implementação e alterações |
| `ACESSIBILIDADE.md` | Implementações e limites conhecidos de acessibilidade |
| `DIAGRAMAS_UML.md` | Diagramas e registros arquiteturais; conferir trechos datados contra o código |
| `docs/context/` | Precedência, escopo, decisões, testes e critérios de conclusão |
| `docs/output/` | Relatórios, checklists, matriz e evidências das rodadas |
| `Documento_de_Requisitos_*.pdf` | Requisitos de referência anexados ao PDF |
| `Documento_de_Testes_e_Validacao_*.pdf` | Casos/resultados de validação anexados ao PDF |

Quando houver conflito, use a decisão mais recente validada, depois os documentos de requisitos/teste atuais e o código observado. Relatórios antigos devem permanecer identificados por data, não ser tratados automaticamente como estado atual.

## 12. Pendências para a próxima equipe

1. Confirmar com o demandante os critérios de aceite e a pessoa responsável pela operação.
2. Confirmar com o professor quais nomes devem aparecer como “integrantes do grupo”; o cadastro institucional contém sete participantes em diferentes funções.
3. Homologar migrations, schema, Storage e RLS no ambiente correto, sem executar bootstrap destrutivo.
4. Verificar consentimento e privacidade, inclusive se o aceite LGPD precisa ser persistido.
5. Completar E2E integrado com contas de teste e registrar evidências sem dados pessoais.
6. Confirmar configuração e domínio publicados em Vercel/Render/Supabase.
7. Decidir, com autorização institucional, se SMTP será configurado; até isso ocorrer, não usar a Central para envio real. WhatsApp não está integrado.
8. Revisar diagramas UML: eles contêm descrições históricas que podem divergir das rotas e autenticação atuais.
9. Publicar o código e artefatos no repositório GitHub oficial do EPEC, após confirmar a URL/organização e revisar secrets/histórico.

## 13. Fontes e rastreabilidade

Este documento consolida o código e os documentos existentes. O PDF único acompanha cópias dos documentos de requisitos e testes/validação, além das documentações técnicas e diagramas versionados. Na cópia compilada, a identificação da equipe dos documentos de requisitos e testes foi atualizada para refletir a equipe discente desta entrega; os arquivos-fonte na raiz do repositório permanecem preservados. Relatórios originais e diagramas que contenham trechos antigos são identificados como registros de época; as seções iniciais deste documento registram as ressalvas atuais.

- Cadastro institucional do projeto (`projeto-cadastro-artistas.docx`): identificação, objetivo, cronograma e equipe.
- `DOCUMENTACAO_PROJETO.md`, `ACESSIBILIDADE.md`, `DIAGRAMAS_UML.md`.
- `docs/context/FONTES_E_PRECEDENCIA.md`, `ESCOPO_E_TESTES.md`, `CONFLITOS_E_DECISOES.md`, `DEFINITION_OF_DONE.md`.
- Manifests, controllers, guards, serviços, DTOs, migrations e configurações do front-end/back-end.
- `Documento_de_Requisitos_Cadastro_Municipal_de_Artistas.pdf`.
- `Documento_de_Testes_e_Validacao_Cadastro_Municipal_de_Artistas.pdf`.
- `DOCUMENTACAO_PROJETO.md`, `ACESSIBILIDADE.md`, `DIAGRAMAS_UML.md` e `docs/output/MATRIZ_RASTREABILIDADE.md`, anexados como documentos do repositório.
- Termo de Ciência e Autorização para Tratamento de Dados Pessoais, publicado em `frontend/public/documentos/` e incluído como anexo final.

**Limite do registro:** o documento não afirma que todo requisito foi aceito, que toda migration está em produção, que o serviço está homologado ou que a auditoria de acessibilidade/segurança foi concluída. Essas afirmações exigem evidência recente do ambiente e aprovação do demandante.
