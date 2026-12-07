# Documentação de Acessibilidade (WCAG 2.1 AA)
> **Termo de Ciência no cadastro — 07/12/2026:** o checkbox obrigatório mantém label e descrição associados. O PDF completo fica disponível por link separado, com foco visível e abertura em nova aba para preservar o estado do formulário. Não foi feita auditoria completa de teclado, leitor de tela, zoom ou contraste nesta alteração.
> **Paleta azul no perfil público — 07/12/2026:** os acentos da página `/artistas/:id` agora seguem o azul principal do catálogo, com foco visível azul e tons claros de borda/superfície. A mudança foi conferida visualmente; não houve cálculo de contraste ou auditoria integral WCAG nesta alteração (C-01).
> **Ajustes finais da fila administrativa — 10/11/2026:** removidos os links sem funcionalidade do menu; avatar/banner, estado da aba e KPIs receberam hierarquia visual reforçada. Alinhamento e quebra de biografia definidos por CSS responsivo. Build passou; sem conferência visual autenticada, teclado, leitor de tela ou contraste calculado.
> **Polimento da fila administrativa — 10/11/2026:** a utilitária `sr-only` agora oculta visualmente rótulos auxiliares sem removê-los da árvore acessível. Biografias da fila quebram palavras contínuas e limitam a duas linhas para evitar overflow. Build verificado; sem teste de leitor de tela, teclado ou captura visual autenticada nesta alteração.
> **Refação visual do painel administrativo — 10/11/2026:** header administrativo inclui busca com label, atalho Ctrl+K, notificação com descrição dinâmica, menu de perfil e controle de sidebar móvel com nomes acessíveis; áreas indisponíveis aparecem como botões desabilitados. O dropdown fecha por clique externo/Escape. Drawer e novos breakpoints não foram verificados visualmente, por teclado ou leitor de tela nesta rodada; WCAG 2.1 AA segue como alvo, sem declaração de conformidade integral.
> **Painel administrativo e fila de pendentes — 10/11/2026:** removido o Navbar público nas rotas administrativas; a navegação mantém sidebar e menu móvel. Fila usa botões nativos, controles rotulados, `aria-pressed` nas seções do drawer, estados de carregamento/erro existentes e foco visível azul. Drawer passa a modal visual em larguras menores, com botão scrim para fechar; foco contido e retorno de foco ainda não foram implementados/verificados. Sem validação de teclado, leitor de tela, contraste calculado ou zoom; WCAG 2.1 AA permanece alvo, sem declaração de conformidade integral.
> **Confirmação LGPD no cadastro — 10/11/2026:** aceite implementado com checkbox nativo associado a label, descrição e aviso de obrigatoriedade; a ação final fica desabilitada até marcar e o handler bloqueia envios sem aceite. O foco usa o estilo nativo com realce azul. Não foram feitos testes de teclado/leitor de tela ou contraste calculado nesta alteração.
> **Cadastro do artista: identidade visual e LGPD — 10/11/2026:** as etapas compartilham cores azuis e tipografia institucional; na revisão, a declaração LGPD ganhou título legível, peso tipográfico reforçado e ícone decorativo. O texto legal não mudou. A conferência visual foi feita apenas na etapa inicial em viewport móvel; contraste calculado, teclado, leitor de tela, revisão e zoom não foram testados. WCAG 2.1 AA segue como alvo, sem declaração de conformidade integral.
> **Paleta azul no cadastro do artista — 10/11/2026:** estados visuais do wizard e campos foram alinhados à paleta azul, preservando as cores semânticas de erro e sucesso. O foco visível passa a usar o azul da identidade. Esta alteração visual não foi validada por cálculo de contraste, teclado, leitor de tela ou zoom; WCAG 2.1 AA permanece alvo, sem declaração de conformidade integral.
> **Páginas Como Funciona e Feedback — 10/11/2026:** novo hero com imagem decorativa (`alt` vazio), hierarquia de títulos e reflow em telas estreitas. Campos mantêm labels, teclado nativo para seleção/avaliação e foco azul visível; estados de erro e sucesso continuam expostos como antes. Revisão limitada ao código: teclado, leitor de tela, contraste calculado e zoom não foram testados. WCAG 2.1 AA segue como alvo, sem declaração de conformidade integral.
> **Menu móvel da home — 10/11/2026:** destaque de login, CTA de cadastro, hover e foco seguem o azul da home; o foco tem contorno azul explícito. Alteração conferida visualmente a 390 px, sem teste de teclado ou leitor de tela; sem declaração de conformidade integral WCAG.
> **Refino responsivo do login administrativo — 10/11/2026:** itens de recursos não têm painéis translúcidos; texto branco e azul claro sobre overlay azul escuro, com ícones em círculos coloridos. Até 1023 px a apresentação é ocultada, mantendo formulário, link de retorno no topo e reflow sem overflow nas medidas conferidas. Contraste foi avaliado visualmente, sem cálculo automatizado ou teste de teclado/leitor de tela; WCAG 2.1 AA segue como alvo, sem declaração de conformidade integral.

> **Login administrativo em duas colunas — 10/11/2026:** formulário e painel informativo têm landmarks e headings próprios, labels associados, checkbox nativo, campo de senha reutilizável, alerta com role="alert", status de recuperação e foco azul visível. O layout empilha em telas menores. Conferência visual feita em browser local; teclado, leitor de tela, zoom real e contraste automatizado não foram auditados. Alvo WCAG 2.1 AA preservado, sem declaração de conformidade integral.

> **Login administrativo sem header — 10/11/2026:** a marca e o nome do produto dentro do cartão são um único link com nome acessível para voltar à página inicial. O cabeçalho e botão Home foram removidos para evitar links de retorno duplicados. Revisão visual local móvel, sem teste de teclado/leitor de tela ou verificação desktop; não representa declaração de conformidade WCAG integral.

> **Telas de acesso — 10/11/2026:** as páginas de login usam novamente azul no foco de campos, ação principal e controle mostrar/ocultar senha; tipografia dos títulos é Plus Jakarta Sans e os textos usam Inter. O login admin usa títulos/landmarks separados para a apresentação e o formulário. Revisão visual local móvel realizada, mas não foram feitos testes com teclado ou leitor de tela nem conferência desktop; WCAG 2.1 AA segue como alvo, sem declaração de conformidade integral.

> **Ajuste de cabeçalhos — 10/11/2026:** cadastro, login e edição do artista agora mostram somente a marca clicável no cabeçalho; seus botões de conta e menu são omitidos. O emblema segue com texto alternativo vazio, pois o link pai contém nome acessível. PNG transparente validado pelos quatro cantos com alfa zero. A cor de foco da ação azul da home não foi conferida no navegador nesta rodada; não implica declaração de conformidade integral WCAG 2.1 AA.

> **Marca e navegação global — 10/11/2026:** a navegação compartilhada aparece em todas as rotas e a imagem do emblema tem `alt` vazio por ser acompanhada por nome textual dentro do mesmo link acessível para a página inicial. O conteúdo da navegação compacta foi reduzido pela nota “Ajuste de cabeçalhos” acima. A alteração foi revisada no código, mas esta rodada não incluiu verificação manual de teclado/leitor de tela ou recaptura visual; não implica declaração de conformidade integral WCAG 2.1 AA.

> **Topo do catálogo — 10/11/2026:** lupa nomeada move foco para o campo; Enter na busca e “Ver todos os artistas” movem foco para o título de resultados. Filtros indicam seleção e a expansão de categorias usa `aria-expanded`; filtro ativo permanece identificado se a faixa for fechada. Menu móvel testado com Enter e Escape e retorno ao acionador. Reflow sem rolagem horizontal a 320, 390, 768, 1024 e 1440px. A arte é decorativa e o título permanece HTML. [Evidências](design-qa.md); sem declaração de conformidade WCAG integral.

> **Cartões em destaque e catálogo — 10/11/2026:** cada cartão usa imagem com texto alternativo, nome como título, categoria/cidade em texto e ações nativas separadas para favorito e perfil. Destaques usam cinco colunas em desktop e duas até 700px; a grade expandida mantém reflow por largura e agora usa tema azul também nos botões, bordas, foco, chips de categoria e rodapé específico da home. Contraste completo do rodapé azul, captura mobile e leitor de tela ainda não foram homologados nesta atualização. “Disponível” continua um selo demonstrativo, não uma afirmação de disponibilidade real. O link de expansão mantém o acesso à lista completa. [QA visual](design-qa.md); WCAG 2.1 AA permanece alvo, sem declaração de conformidade integral.

> **Perfil completo — 23/10/2026:** página dedicada usa links de navegação e âncoras; antigo modal público foi removido. Lightbox, PDF e drawer admin têm foco contido, Escape e retorno ao acionador, inclusive PDF aninhado. Testados setas/Tab/Shift+Tab, compartilhamento com status, retry, cinco larguras320..1440 sem overflow, PDF e admin a320. Capturas/JSON em `codex/output/artist-profile-evidence/`; detalhes no [relatório do perfil](codex/output/ARTIST_PUBLIC_PROFILE_REPORT.md) e [QA visual](design-qa.md). Conteúdo PDF de terceiros, leitor de tela real, zoom real200% e contraste com todas as fotos ainda precisam de homologação. **WCAG2.1 AA é alvo, sem declaração de conformidade total.** Referências abaixo ao modal público descrevem a implementação histórica substituída nesta rodada.

> **Rodada de qualidade de 23/10/2026:** WCAG 2.1 AA permanece alvo, sem declaração de conformidade integral. Foram executadas 40 combinações de rota/largura, teclado em logins/menus/modais, wizard a 320px e contraste computado de texto. Home preserva sessão e os dois logins têm mostrar/ocultar senha. Zoom real de 200%, leitor de tela, hero/gradientes e homologação com usuários continuam pendentes. Evidências e limites em [FRONT_QUALITY_A11Y_RESPONSIVE_REPORT.md](codex/output/FRONT_QUALITY_A11Y_RESPONSIVE_REPORT.md). O histórico de migração e testes anteriores não substitui essa auditoria.

Este documento descreve as melhorias de acessibilidade implementadas na aplicação **Cadastro Municipal de Artistas**, tendo como alvo as **Diretrizes de Acessibilidade para Conteúdo Web (WCAG 2.1 Nível AA)**.

---

## 🎯 Objetivo

Garantir que a plataforma seja totalmente acessível a todas as pessoas, incluindo usuários que utilizam navegadores com leitores de tela (NVDA, VoiceOver, JAWS), navegação exclusiva por teclado ou leitores de alto contraste.

---

## 📌 Resumo das Implementações

### 1. ⌨️ Navegação por Teclado e Foco Visível
- **Estilo de Foco Global (`:focus-visible`):** Adicionado anel de foco destacado (roxo `#7C3AED` com sombra externa) em botões, links, cards interativos e elementos acionáveis.
- **Interatividade:** O card usa `article` e um botão nativo de abrir perfil, separado do favorito. Filtros e tags usam botões nativos. Enter e Espaço acionam esses controles sem depender de um `role="button"` contendo outros controles interativos.

### 2. 🪟 Modais e Diálogos Interativos (Portal)
- **Atributos de Diálogo:** O modal de detalhes do artista conta com `role="dialog"`, `aria-modal="true"` e `aria-labelledby`.
- **Trap de Foco (Focus Trap):** A navegação por <kbd>Tab</kbd> permanece contida no modal enquanto ele estiver aberto.
- **Fechamento via Teclado:** Suporte para fechar o modal pressionando a tecla <kbd>Escape</kbd>.
- **Gerenciamento de Foco:** O foco é movido automaticamente para o botão de fechar ao abrir o modal.
- **Retorno e rolagem:** Escape devolve foco ao acionador; o hook comum bloqueia a rolagem de fundo e restaura seu estado ao fechar. Perfil e editor administrativo foram percorridos por Tab/Shift+Tab e conferidos a 320px.

### 3. 📝 Formulários Acessíveis e Autocompletar
- **Associação de Rótulos:** Formulários auditados usam `label` vinculado por `htmlFor`/`id`; isso não equivale a uma verificação completa por leitor de tela de todos os estados.
- **Preenchimento Automático (`autocomplete`):** Atributos adicionados em campos padrão (`name`, `email`, `tel`, `address-level2`, `new-password`, etc.).
- **Mensagens de Erro (`role="alert"` / `aria-live`):** Estão marcadas para anúncio; anúncio sonoro real ainda depende de teste com leitor de tela. Bio exige 20..2000 caracteres e recebe foco quando inválida.
- **Campos Obrigatórios:** Marcados explicitamente com `required` e `aria-required="true"`.
- **Barra de Progresso (Wizard Steps):** Etapas do cadastro utilizam `role="progressbar"`, `aria-valuenow`, `aria-current="step"` e suporte completo via teclado.

### 4. 🎨 Contraste de Cores e Tipografia
- **Texto Secundário (`--text-secondary`):** `#4B5563`, com razão de contraste 7,56:1 sobre branco.
- **Texto Suavizado (`--text-muted`):** Atualizado para `#626B7A`: 4,74:1 sobre `#F1EFFE`. O valor anterior `#6B7280` atingia apenas 4,26:1 nesse fundo.
- **Cores semânticas:** Verde `#047857` com branco 5,48:1; vermelho `#B91C1C` sobre branco 6,47:1; CTA laranja `#C2410C` com branco 5,18:1. Roxo principal preservado. Borda de input `#8B7AA9` atinge 3,39:1 sobre fundo secundário.
- **Tipografia:** Inventário de todos os nove CSS; body/inputs 16px, labels/ações principais 14px e auxiliares prioritários 13px. Selos compactos menores permanecem sujeitos à revisão com zoom.
- **Badges de Categoria:** Ajustados para tom roxo escuro (`#5B21B6`) aumentando a legibilidade.

### 5. 🔊 Semântica HTML e Leitores de Tela
- **Idioma Principal:** Declarado `lang="pt-BR"` no elemento `<html>`.
- **Título Descritivo:** Tag `<title>` atualizada para *"Cadastro Municipal de Artistas — Bagé/RS"*.
- **Estrutura de Cabeçalhos:** Ajustada a hierarquia de `<h1>`, `<h2>` e `<h3>` no cabeçalho, rodapé e páginas.
- **Ocultação de Elementos Decorativos:** Ícones visuais possuem `aria-hidden="true"` para evitar poluição de áudio.
- **Links Externos:** Incluem identificação `aria-label` explicitando abertura em nova aba (ex: *(abre em nova aba)*).

---

## 📂 Arquivos Atualizados

| Arquivo | Descrição da Alteração |
|---|---|
| `frontend/index.html` | Idioma `lang="pt-BR"`, `<title>` descritivo e `<meta description>` |
| `frontend/src/index.css` | Contraste de variáveis de cor e `:focus-visible` global |
| `frontend/src/pages/Portal/Portal.css` | Contraste de badges e `:focus-visible` específico |
| `frontend/src/pages/Portal/Portal.tsx` | Semântica de busca, cards interativos, teclado e modal acessível |
| `frontend/src/pages/Cadastro/CadastroArtista.tsx` | Labels, autocompletar, fieldsets, progresso e alertas |
| `frontend/src/pages/Artista/EditarCadastro.tsx` | Labels, autocompletar, suporte a e-mail readonly e feedback |
| `frontend/src/pages/Admin/Login.tsx` | Form de login admin acessível com alertas e autocompletar |
| `frontend/src/pages/Artista/ArtistaLogin.tsx` | Form de login artista acessível com alertas e autocompletar |
| `frontend/src/components/Navbar.tsx` | `<nav aria-label>`, `aria-expanded` no menu mobile e atalhos |
| `frontend/src/components/Footer.tsx` | `<nav aria-label>` por coluna e correção de níveis de títulos |

---

## 🧪 Como Testar a Acessibilidade

1. **Navegação Apenas por Teclado:**
   - Use <kbd>Tab</kbd> / <kbd>Shift + Tab</kbd> para percorrer todos os elementos interativos.
   - Pressione <kbd>Enter</kbd> ou <kbd>Espaço</kbd> para acionar botões, filtros e abrir cards.
   - Pressione <kbd>Esc</kbd> para fechar modais.

2. **Testes com Leitor de Tela:**
   - Execute o **NVDA** (Windows) ou **VoiceOver** (macOS/iOS).
   - Navegue pelos formulários e verifique se o nome do campo e a mensagem de erro são lidos corretamente.

3. **Auditoria Automatizada:**
   - Utilize a extensão **axe DevTools** ou a aba **Lighthouse > Accessibility** nas Ferramentas do Desenvolvedor do Chrome.

