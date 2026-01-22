# Blueprint do Projeto: KeyTracker Pro

## Visão Geral

O KeyTracker Pro é uma aplicação web moderna, desenvolvida em React, para o gerenciamento e rastreamento de chaves físicas em tempo real. A ferramenta permite que os usuários localizem chaves, verifiquem seu status (disponível ou em uso) e visualizem um histórico detalhado de movimentações. A autenticação de usuários é gerenciada pelo Firebase, garantindo um acesso seguro e individualizado.

O projeto utiliza uma arquitetura baseada em componentes, com uma interface de usuário limpa e reativa, construída com Material-UI. A geolocalização e os mapas são integrados para fornecer uma experiência visual e intuitiva.

---

## Funcionalidades Implementadas

### 1. Autenticação de Usuários com Firebase

- **Login e Criação de Conta:** Os usuários podem se autenticar ou criar uma nova conta usando e-mail e senha. O Firebase Authentication é o responsável por gerenciar a segurança e a sessão dos usuários.
- **Rotas Protegidas:** O acesso às páginas principais (Home, Detalhes da Chave, Admin) é restrito a usuários autenticados. Tentativas de acesso não autorizado redirecionam para a página de login.
- **Logout:** Usuários autenticados podem encerrar sua sessão de forma segura através de um botão "Sair" na barra de navegação.

### 2. Visualização e Filtragem de Chaves

- **Listagem Completa:** A página inicial exibe uma lista de todas as chaves cadastradas, com seus respectivos nomes e status.
- **Filtros Avançados:** Os usuários podem filtrar a lista de chaves por:
  - **Nome da Chave:** Busca textual para encontrar chaves específicas.
  - **Localização:** Filtros por Estado (UF) e Município, com dados consumidos da API do IBGE.
- **Status Visual:** Chips coloridos indicam o status de cada chave ("Disponível" ou "Em Uso"), permitindo uma identificação rápida.

### 3. Detalhes e Rastreamento da Chave

- **Página de Detalhes:** Cada chave possui uma página dedicada que exibe informações aprofundadas.
- **Mapa Interativo:** Um mapa (Google Maps) mostra a localização exata da chave (se estiver em uso) ou de seu local de armazenamento.
- **Ações do Usuário:**
  - **Retirada:** Botão para retirar uma chave, habilitado apenas se o usuário estiver a uma curta distância (50 metros) do ponto de armazenamento.
  - **Registro de Uso e Devolução:** Ações para registrar o uso ou a devolução de uma chave.
- **Histórico de Movimentações:** Uma lista detalhada registra todas as ações (retirada, uso, devolução) com data, hora e coordenadas geográficas de cada evento.

### 4. Gerenciamento de Chaves (Admin)

- **Adição de Novas Chaves:** Uma página de administração permite o cadastro de novas chaves no sistema.
- **Formulário de Cadastro:** O formulário inclui campos para nome, UF e município, garantindo que as novas chaves sejam compatíveis com os filtros de busca.

---

## Plano Atual (Concluído)

- **Tarefa:** Implementar um sistema de autenticação de usuários utilizando o Firebase.
- **Status:** Concluído.
- **Passos Executados:**
  1. **Instalação do Firebase:** Adição da dependência `firebase` ao projeto.
  2. **Configuração do Projeto:** Criação do arquivo `src/firebase.js` com as configurações de conexão.
  3. **Página de Login:** Desenvolvimento da UI e da lógica para login e criação de conta em `src/pages/Login.jsx`.
  4. **Contexto de Autenticação:** Criação do `AuthContext` para gerenciamento do estado de autenticação em toda a aplicação.
  5. **Proteção de Rotas:** Implementação de um componente `ProtectedRoute` para restringir o acesso a usuários não autenticados.
  6. **Atualização da UI:** Adição do botão "Sair" e condicionais para exibir conteúdo com base no status de autenticação do usuário.
