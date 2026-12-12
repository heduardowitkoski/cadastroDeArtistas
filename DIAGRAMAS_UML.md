# Diagramas UML - Cadastro Municipal de Artistas

## Registro histórico — perfil e mídias, 23/10/2026

Registro do modelo descrito em 23/10/2026. A figura abaixo representa o conteúdo PlantUML deste arquivo; ela não comprova homologação nem substitui decisões posteriores registradas na documentação de continuidade.

![Registro histórico — perfil e mídias, 23/10/2026](codex/assets/uml/diagrama-01.svg)

Novas entidades: `artist_media`, `artist_events`, `artist_profile_stats`, `artist_view_sessions` têm FK para `artistas` com cascata; `artist_media_cleanup` preserva fila independente após exclusão. Nenhuma edição de agenda pelo artista enquanto ownership não estiver decidido. Contador de favoritos global não existe. Contratos e limites em `codex/output/ARTIST_PUBLIC_PROFILE_REPORT.md` e `ARTIST_MEDIA_STORAGE_REPORT.md`.

> **Registro histórico — 23/10/2026:** os diagramas são conceituais, não representam todo o schema nem comprovam homologação. As descrições de rotas, acesso e decisões refletem aquela data; para o estado atual, prevalece a documentação de continuidade do PE-II.


Este documento reúne os diagramas do sistema **Cadastro Municipal de Artistas** em formato visual. As fontes PlantUML correspondentes estão em `codex/assets/uml/` e podem ser editadas e renderizadas novamente pelo serviço PlantUML.

---

## 1. Diagrama de Casos de Uso

Mostra **quem** usa o sistema e **o que** cada um pode fazer:

![1. Diagrama de Casos de Uso](codex/assets/uml/diagrama-02.svg)

---

## 2. Diagrama de Entidades e Perfis

Mostra quem participa do sistema e **o que é guardado** sobre cada pessoa:

![2. Diagrama de Entidades e Perfis](codex/assets/uml/diagrama-03.svg)

---

## 3. Diagrama de Sequência: Inscrição e Aprovação

A jornada completa, da inscrição de um artista até ele aparecer no mural público:

![3. Diagrama de Sequência: Inscrição e Aprovação](codex/assets/uml/diagrama-04.svg)

---

## 4. Diagrama de Sequência: Avaliação do Público (Feedback)

Do momento em que o cidadão dá sua opinião até a equipe ler:

![4. Diagrama de Sequência: Avaliação do Público (Feedback)](codex/assets/uml/diagrama-05.svg)

---

## 5. Diagrama de Implantação (Onde o sistema mora)

Uma visão simples de como as partes do sistema se conectam na internet:

![5. Diagrama de Implantação (Onde o sistema mora)](codex/assets/uml/diagrama-06.svg)
