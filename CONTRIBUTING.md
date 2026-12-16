# Como trabalhamos no Cadastro Municipal de Artistas

Começamos reproduzindo o comportamento atual. Registramos o que aconteceu, o que o requisito prevê e qual caso de teste permite conferir a correção. Assim evitamos refazer funcionalidades ou transformar propostas antigas em novas obrigações.

## Antes de mexer no código

Lemos os documentos nesta ordem e conferimos as versões em cada `package.json` e `package-lock.json`.

1. [Estado do projeto e histórico técnico](DOCUMENTACAO_PROJETO.md)
2. [Acessibilidade e verificações pendentes](ACESSIBILIDADE.md)
3. [Diagramas UML](DIAGRAMAS_UML.md)
4. [Fluxos em Mermaid](DIAGRAMAS_MERMAID.md)
5. [Fontes e precedência](docs/context/FONTES_E_PRECEDENCIA.md)
6. [Escopo e testes](docs/context/ESCOPO_E_TESTES.md)
7. [Decisões e dúvidas em aberto](docs/context/CONFLITOS_E_DECISOES.md)
8. [Critérios de conclusão](docs/context/DEFINITION_OF_DONE.md)
9. Guia da área alterada, [interface](frontend/CONTRIBUTING.md) ou [API](backend/CONTRIBUTING.md).

Se houver divergência sobre o escopo, consultamos primeiro a decisão mais recente validada pela equipe e pelo demandante. Em seguida vêm testes e validação, requisitos, documentação técnica confirmada pelo código, registros de reunião, projeto de extensão e critérios iniciais, relatórios e protótipos históricos e, por último, imagens antigas.

## Desenvolvimento e revisão

- Fazemos alterações pequenas que possam ser avaliadas isoladamente. Uma troca de tecnologia ou uma regra nova de negócio precisa de acordo da equipe. Registramos a decisão no documento correspondente.
- Ligamos cada mudança aos RF, RNF e CT aplicáveis. Para uma funcionalidade marcada como concluída, verificamos implementação, contrato HTTP, persistência, autorização, testes e comportamento em execução.
- Validamos os dados na interface e na API. Verificamos o papel administrativo e o vínculo de cada artista no servidor. Usamos dados fictícios nos testes e nas capturas. Mantemos CPF/CNPJ, feedbacks, credenciais e demais dados privados fora das respostas públicas, dos logs e do Git.
- Versionamos as alterações de banco com instruções de aplicação e verificação. Trabalhamos em base isolada, sem operações destrutivas em produção.
- Atualizamos a documentação existente quando o comportamento muda. Registramos motivo, ambiente e limites da verificação.

## Antes de abrir uma revisão

Seguimos os [comandos do README](README.md#verificações) para instalação limpa, lint, tipagem, build e testes aplicáveis. Conferimos o fluxo completo, as entradas inválidas e o acesso negado. Na interface, incluímos teclado e acessibilidade. Para registrar um resultado como aprovado, precisamos ter executado a verificação.

Na descrição da entrega incluímos arquivos alterados, requisitos e casos de teste, comandos executados, resultados, riscos, decisões pendentes e próximo passo. Indicamos se usamos dados em memória ou um ambiente integrado.
