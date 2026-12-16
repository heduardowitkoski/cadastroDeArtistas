# Revisão da API

Seguimos o [guia da equipe](../CONTRIBUTING.md) e mantemos o [inventário de rotas](README.md) junto ao código. Para cada mudança conferimos método, caminho, autenticação, papel, DTO, resposta e RF ou CT nos controllers, serviços e testes.

## O que verificamos

- A validação do Nest rejeita campos extras e dados inválidos. O servidor decide quais propriedades podem sair em respostas públicas. Testamos os três estados da ficha e a ausência de e-mail, CPF/CNPJ e informações de gestão no catálogo.
- O servidor valida a sessão e o papel de administrador. Fazemos chamadas sem sessão, com conta comum e com conta autorizada. Um valor de papel enviado no corpo não concede acesso.
- Para `/artistas/me` usamos o e-mail confirmado da sessão. Verificamos a ausência de vínculo, o isolamento das mídias, a rejeição de campos administrativos e a volta para `Pendente`. Registramos rotas literais antes das parametrizadas com o mesmo método.
- Conferimos formato, tamanho, conteúdo e vínculo de cada arquivo. Não registramos documentos, senhas, tokens, URLs assinadas ou conteúdo de feedback no log.
- A aprovação publica a ficha. A rejeição e a desaprovação retiram a visibilidade. Testamos a exclusão definitiva separadamente, em base descartável, incluindo os arquivos associados.

Para reproduzir uma falha usamos primeiro as suítes locais. Em homologação registramos qual migração estava aplicada e o que foi confirmado em Auth, PostgreSQL e Storage.
