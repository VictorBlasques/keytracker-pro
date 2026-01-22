# Blueprint do Projeto: KeyTracker Pro

## Visão Geral

O KeyTracker Pro é uma aplicação web moderna, desenvolvida em React, para o gerenciamento e rastreamento de chaves físicas em tempo real. A ferramenta permite que os usuários localizem chaves, verifiquem seu status e visualizem um histórico detalhado de movimentações. A autenticação é gerenciada pelo Firebase, e uma IA contextual (chatbot) está integrada para responder a perguntas específicas sobre cada chave, proporcionando uma experiência de usuário rica e interativa.

---

## Funcionalidades Implementadas

### 1. Autenticação e Segurança
- **Login Centralizado:** Apenas usuários existentes podem fazer login. A criação de novas contas foi removida da tela de login para aumentar a segurança.
- **Criação de Usuários pelo Admin:** A funcionalidade de cadastrar novos usuários é exclusiva da área de Administração (`/admin`), permitindo controle total sobre quem tem acesso ao sistema.
- **Rotas Protegidas:** Acesso restrito às páginas principais (`/`, `/key/:id`, `/admin`) apenas para usuários autenticados.
- **Logout:** Encerramento seguro da sessão do usuário.

### 2. Visualização e Filtragem de Chaves
- **Listagem e Mapa:** A página inicial exibe as chaves em uma lista e em um mapa interativo.
- **Filtros Avançados:** Filtros por nome, estado (UF) e município.
- **Status Visual:** Indicadores coloridos para status "Disponível" ou "Em Uso".

### 3. Detalhes e Ações da Chave
- **Página de Detalhes:** Visualização aprofundada com mapa, status, e histórico de movimentações.
- **Ações Geográficas:** A retirada da chave é condicionada à proximidade do usuário (50m).
- **Registro de Atividades:** Ações para registrar retirada, uso e devolução da chave, com cada evento sendo adicionado ao histórico.

### 4. IA Contextual (Chatbot por Chave)
- **Chatbot Específico:** Um chatbot de IA está disponível na página de detalhes de cada chave.
- **Guia para o Usuário:** Ao ser aberto, o chatbot exibe uma mensagem de boas-vindas com exemplos de perguntas.
- **Indicador de Carregamento:** Feedback visual de "digitando..." é exibido enquanto a IA processa uma pergunta.
- **Payload para o Backend:** A comunicação com a Cloud Function envia um JSON contendo a pergunta do usuário e o ID do documento da chave.

### 5. Gerenciamento de Chaves (Admin)
- **Adição de Novas Chaves:** A página de administração permite o cadastro de novas chaves no sistema.

---

## Plano Atual (Concluído)

- **Tarefa:** Centralizar a criação de usuários na área do administrador.
- **Status:** Concluído.
- **Passos Executados:**
  1. **Simplificação da Página de Login:** A opção e a lógica para "Criar Conta" foram removidas do componente `Login.jsx`.
  2. **Movimentação da Funcionalidade:** Um novo formulário para "Cadastrar Novo Usuário" foi implementado na página `Admin.jsx`.
  3. **Remoção de Redundâncias:** A rota `/register` foi removida do `App.jsx` e o arquivo da página de registro foi confirmado como inexistente.
