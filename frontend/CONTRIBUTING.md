# Revisão da interface

Seguimos o [guia da equipe](../CONTRIBUTING.md). Antes de criar uma tela, consultamos [as rotas](src/App.tsx), os componentes compartilhados e o fluxo existente. Mantemos os contratos descritos no [guia da API](../backend/README.md).

## Para cada alteração

1. Conferimos método, rota, dados enviados, status esperado, tratamento de erro e requisito. Validamos a entrada e confirmamos a mesma proteção na API.
2. Verificamos carregamento, resposta vazia, erro e sucesso. No cadastro, percorremos as quatro etapas, voltamos para corrigir um campo e verificamos o aceite obrigatório antes do envio.
3. Usamos links para navegar, botões para ações e rótulos associados aos campos. Aplicamos ARIA quando a semântica nativa não basta.
4. Percorremos a tela com Tab e Shift+Tab. Conferimos abertura e fechamento de menus e diálogos, Escape, retorno do foco, títulos, imagens, contraste, zoom e leitura de erros. Incluímos o menu móvel e os dois logins quando afetados.
5. Registramos ambiente e resultados em [Acessibilidade](../ACESSIBILIDADE.md). WCAG 2.1 AA é a meta atual. Qualquer revisão dessa meta depende de decisão e auditoria da equipe.

A proteção de rotas no navegador orienta a navegação. A API precisa validar as permissões antes de fornecer dados privados.
