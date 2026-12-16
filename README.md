# Cadastro Municipal de Artistas de Bagé

**UNIPAMPA · Campus Bagé · Engenharia de Computação · Práticas Extensionistas II**

Um artista de Bagé pode cadastrar seu trabalho, reunir o portfólio e manter seu perfil atualizado. A equipe do Conselho Municipal de Políticas Culturais de Bagé (CMPC) analisa cada inscrição. A comunidade pode encontrar artistas por nome, categoria ou palavra-chave e consultar os perfis aprovados sem fazer login.

[Executar a demonstração](#demonstração-local) · [Configurar o Supabase](#desenvolvimento-com-supabase) · [Rodar os testes](#verificações) · [Consultar a documentação](#documentação-e-entrega)

![Catálogo em uma versão de demonstração com busca, filtros e panorama de Bagé](docs/output/catalog-header-evidence/wide-top.png)

## Demonstração local

Para apresentar o projeto ou explorar os fluxos antes de configurar o banco, use o modo de demonstração. Ele executa a interface React e a API NestJS com contas e dados fictícios em memória. Dispensa arquivos `.env`. A simulação de login é exclusiva para testes locais.

Usamos **Node.js 24.16.0 e npm 11.13.0** na verificação. Abra dois terminais na raiz do projeto. No Windows, use `npm.cmd` se o PowerShell bloquear `npm.ps1`.

**Terminal 1 · API** — aguarde a mensagem `QA LOCAL`.

```sh
npm --prefix backend ci
npm --prefix backend run demo
```

**Terminal 2 · Interface**

```sh
npm --prefix frontend ci
npm --prefix frontend run demo
```

Abra **[http://127.0.0.1:5187](http://127.0.0.1:5187)**. Mantenha esse endereço e essa porta, pois a API de demonstração em `127.0.0.1:3207` permite essa origem. Use apenas dados fictícios. A senha de exemplo para os dois acessos abaixo é `demonstracao`.

### Roteiro para apresentação

| Etapa | Ação | Resultado esperado |
| --- | --- | --- |
| 1. Descoberta | No catálogo, busque `Teatro` e pressione Enter. | A lista mostra o perfil “Nome público 4”. |
| 2. Edição | Em [Entrar](http://127.0.0.1:5187/artista/login), use `artist1@example.test`. Altere o nome artístico e salve. | A ficha volta para **Pendente** e sai do catálogo. |
| 3. Análise | Saia da conta do artista. No [painel](http://127.0.0.1:5187/admin/login), use `admin@example.test`. Confira o nome alterado e aprove a ficha. | A fila de pendentes diminui e o catálogo passa a mostrar o novo nome. |
| 4. Avaliação | Em [Feedback](http://127.0.0.1:5187/feedback), escolha uma nota e escreva uma mensagem. | O site confirma o envio. A consulta das mensagens é restrita à administração. |

Para encerrar, pressione `Ctrl+C` nos dois terminais. Reiniciar a API restaura os dados fictícios. Favoritos e sessões podem continuar no navegador. Nunca publique os servidores de demonstração.

## Como o sistema funciona

| Área | Rotas da interface | Recursos |
| --- | --- | --- |
| Comunidade | `/`, `/artistas/:id`, `/como-funciona`, `/feedback` | Busca, filtros, perfil público, portfólio, agenda e avaliação |
| Artista | `/cadastrar`, `/artista/login`, `/artista/editar` | Inscrição em quatro etapas, revisão, edição da ficha e gerenciamento das próprias mídias |
| Gestão | `/admin/login`, `/admin` | Análise, aprovação, rejeição, edição, exclusão, agenda e consulta de feedbacks |

O cadastro começa como **Pendente**. Confirmar o e-mail permite acessar a ficha vinculada à conta. Somente a aprovação administrativa torna o perfil público. Alterações pelo artista exigem nova análise. Desaprovar retira a ficha do catálogo e preserva o registro. Excluir remove o registro.

```mermaid
flowchart LR
  UI["React 19 · Vite 8"] -->|REST| API["NestJS 11"]
  UI -->|Login| Auth["Supabase Auth"]
  API -->|Valida a sessão| Auth
  API --> DB["PostgreSQL"]
  API --> Midias["Storage privado"]
```

A [interface](frontend/README.md) e a [API](backend/README.md) usam TypeScript e têm dependências separadas. O [protótipo](figma/README.md) é uma referência visual independente.

## Desenvolvimento com Supabase

Para testar persistência, permissões e autenticação reais, use um projeto de homologação da equipe. Instale as dependências com os dois comandos `npm ci` acima. Se ainda não existirem arquivos locais, copie [backend/.env.example](backend/.env.example) para `backend/.env` e [frontend/.env.example](frontend/.env.example) para `frontend/.env`.

| Arquivo | Variáveis |
| --- | --- |
| `backend/.env` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` e `FRONTEND_URL` para a origem da interface |
| `frontend/.env` | `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` do mesmo projeto |

A chave privilegiada fica somente no servidor. Tudo que recebe o prefixo `VITE_` pode chegar ao navegador. Obtenha as credenciais com a equipe e não as inclua no Git.

> **Banco de dados** — As [migrações](backend/migrations/) pressupõem uma base com `artistas` e `feedbacks`. O arquivo `backend/supabase.sql` apaga tabelas e desativa RLS. Nunca o execute em uma base existente. Para uma instalação sem banco preparado, use a demonstração local.

Em terminais separados, execute `npm --prefix backend run start:dev` e `npm --prefix frontend run dev`. A API local usa `http://localhost:3001` por padrão. Acesse a URL indicada pelo Vite, normalmente `http://localhost:5173`.

**Antes de publicar**, confira [a configuração da interface](frontend/README.md#ambientes) e [as dependências da API](backend/README.md#ambientes). O build normal aponta para um destino fixo no Render. A variável `VITE_API_URL` ainda não altera esse destino.

## Verificações

Execute a partir da raiz após a instalação. Os builds incluem compilação TypeScript.

```sh
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix backend run lint:check
npm --prefix backend test -- --runInBand
npm --prefix backend run test:e2e -- --runInBand
npm --prefix backend run build
```

Em **16/12/2026**, passaram 26 testes do front, 8 unitários da API e 119 de integração HTTP. A suíte usa Supabase simulado e precisa de acesso a portas locais. Os resultados e os limites da validação estão no [registro técnico](DOCUMENTACAO_PROJETO.md). Ainda precisamos homologar Auth, banco, Storage, e-mails e acessibilidade com o ambiente e os usuários da instituição.

## Documentação e entrega

- [Documento completo de continuidade em PDF](docs/output/pdf/Documentacao_Completa_PE-II_Cadastro_Municipal_Artistas.pdf) e [fonte editável](docs/output/DOCUMENTACAO_COMPLETA_PE-II.md)
- [Requisitos](Documento_de_Requisitos_Cadastro_Municipal_de_Artistas.pdf), [testes e validação](Documento_de_Testes_e_Validacao_Cadastro_Municipal_de_Artistas.pdf) e [matriz de rastreabilidade](docs/output/MATRIZ_RASTREABILIDADE.md)
- [Diagramas UML](DIAGRAMAS_UML.md), [fluxos em Mermaid](DIAGRAMAS_MERMAID.md) e [acessibilidade](ACESSIBILIDADE.md)
- [Guia de contribuição](CONTRIBUTING.md), [decisões da equipe](docs/context/CONFLITOS_E_DECISOES.md) e [critérios de conclusão](docs/context/DEFINITION_OF_DONE.md)

**Equipe discente** — Matheus Fagundes de Oliveira e Thalys Lemos Correa.

**Coordenação** — Leonardo Bidese de Pinho e Carlos Michel Betemps.
