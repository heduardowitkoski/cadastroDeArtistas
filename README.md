# Cadastro Municipal de Artistas de Bagé

Aplicação web para cadastro e divulgação de artistas de Bagé e gestão administrativa dos cadastros. Este repositório reúne o front-end React/Vite, a API NestJS, integração com Supabase, protótipo visual, migrations, documentação e evidências.

## Documentação de continuidade — PE-II

- **PDF único para entrega acadêmica:** `codex/output/pdf/Documentacao_Completa_PE-II_Cadastro_Municipal_Artistas.pdf`
- **Fonte editável:** [codex/output/DOCUMENTACAO_COMPLETA_PE-II.md](codex/output/DOCUMENTACAO_COMPLETA_PE-II.md)
- **Orientação para continuar o desenvolvimento:** leia `AGENTS.md` e os arquivos de `codex/context/` antes de alterar o projeto.
- **Requisitos e validação de referência:** PDFs `Documento_de_Requisitos_Cadastro_Municipal_de_Artistas.pdf` e `Documento_de_Testes_e_Validacao_Cadastro_Municipal_de_Artistas.pdf` na raiz.

O PDF tem capa acadêmica com identificação da entidade, da equipe discente e da coordenação, tipografia Calibri alinhada ao Documento de Requisitos de Sistema, documentação de continuidade e anexos. As cópias de requisitos e testes dentro do PDF atualizam a identificação da equipe; os arquivos-fonte na raiz do repositório permanecem preservados. Relatórios em `codex/output/` têm datas e limitações próprias; não representam automaticamente o estado atual da produção.

## Preparar em outro computador

Requer Node.js e npm compatíveis com os manifests/lockfiles. Crie dois terminais a partir da raiz.

Terminal 1:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Preencha `backend/.env` localmente com `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`, usando o canal seguro da equipe. A chave privilegiada só pode ficar no backend.

```powershell
npm run start:dev
```

Terminal 2:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

Preencha `frontend/.env` localmente com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. O arquivo `frontend/src/lib/apiConfig.ts` define atualmente a URL local de desenvolvimento e o destino de produção; confira-o antes de trocar ambientes. Nunca crie variável `VITE_` para uma chave privilegiada.

```powershell
npm run dev
```

`figma/` é um protótipo separado. Consulte `figma/README.md` para executá-lo.

## Scripts de verificação

Consulte os scripts reais em `backend/package.json` e `frontend/package.json`. O lint do backend configurado como `npm run lint` usa `--fix` e modifica arquivos; para checagem sem correções, execute ESLint diretamente sem essa opção. Registre os comandos e resultados quando fizer validação.

## Segurança e operação

- Nunca commite `.env`, tokens, senhas, CPF/CNPJ ou dados pessoais. Mantenha `.env.example` sem valores secretos.
- O GitHub não transporta as configurações de Supabase, Render ou Vercel; configure-as nos respectivos serviços por canais seguros.
- Antes de publicar, revise o histórico Git. Remover um arquivo do índice não apaga segredos já gravados em commits; se uma chave foi exposta, rotacione-a.
- **Não execute `backend/supabase.sql` em um banco existente**: é um bootstrap histórico e pode destruir dados/estrutura.
- Revise migrations individualmente, confira o ambiente e faça backup conforme o processo institucional.
- A página de comunicação por e-mail e endpoints associados ainda estão no código, mas o envio não está homologado nem configurado para uso real. WhatsApp não está integrado.
- A configuração real de produção e as permissões do banco não são declaradas aprovadas apenas por este README; consulte a documentação de continuidade e evidências datadas.

## Mapa da documentação

- [Documentação completa de continuidade PE-II](codex/output/DOCUMENTACAO_COMPLETA_PE-II.md)
- `DOCUMENTACAO_PROJETO.md` — histórico de implementação e alterações.
- `ACESSIBILIDADE.md` — implementação e limites conhecidos de acessibilidade.
- `DIAGRAMAS_UML.md` e `DIAGRAMAS_MERMAID.md` — diagramas; conferir conteúdo datado contra o código.
- `codex/context/` — precedência, escopo, decisões, testes e critérios de conclusão.
- `codex/output/` — relatórios, checklists, matriz e evidências por rodada.

O destino remoto atual deve ser conferido antes de enviar. Para a entrega acadêmica, confirmar a URL/organização oficial do GitHub do EPEC e revisar secrets/histórico antes do push.
