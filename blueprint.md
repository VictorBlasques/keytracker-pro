# Blueprint do Projeto: KeyTracker Pro

## Visão Geral

O KeyTracker Pro é uma aplicação web moderna, desenvolvida em React, para o gerenciamento e rastreamento de chaves físicas em tempo real. A ferramenta permite que os usuários localizem chaves, verifiquem seu status e visualizem um histórico detalhado de movimentações. A autenticação é gerenciada pelo Firebase, e uma IA contextual (chatbot) está integrada para responder a perguntas específicas sobre cada chave, proporcionando uma experiência de usuário rica e interativa.

---

## Funcionalidades Implementadas

### 1. Autenticação e Dados do Usuário
- **Login Centralizado:** Apenas usuários existentes podem fazer login.
- **Cadastro Completo:** O formulário de criação de usuário na área de Administração (`/admin`) agora inclui os campos "Nome Completo", "Empresa" e "UF".
- **Armazenamento no Firestore:** As informações adicionais do usuário são salvas em uma coleção `users` no Firestore, vinculadas pelo UID do usuário.
- **Dados no Contexto e `sessionStorage`:** Após o login, os dados do usuário são carregados do Firestore, armazenados no `sessionStorage` e disponibilizados em toda a aplicação através do `AuthContext`.
- **Rotas Protegidas:** Acesso restrito às páginas principais apenas para usuários autenticados.
- **Logout:** Encerramento seguro da sessão.

### 2. Dashboard de Inteligência
- **Layout Otimizado:** O dashboard (`/dashboard`) possui um layout aprimorado, com os principais gráficos na parte superior e um mapa em destaque na parte inferior.
- **Gráfico de Status:** Um gráfico de pizza exibe a proporção de chaves "Disponíveis" vs. "Em Uso".
- **Gráfico de Distribuição:** Um gráfico de barras mostra a quantidade de chaves por município.
- **Mapa de Visão Geral Amplo:** Um mapa Leaflet interativo e de grande dimensão exibe todas as chaves, com marcadores coloridos indicando o status em tempo real.

### 3. Visualização e Filtragem de Chaves
- **Grade de Cards Moderna:** A página inicial (`/`) foi redesenhada para exibir as chaves em uma grade de cards responsiva e informativa.
- **Informações Detalhadas no Card:** Cada card exibe o nome da chave, status (com ícone e cor), localização (município/UF) e a data da última atualização.
- **Acesso Rápido:** Um botão "Ver Detalhes" em cada card permite a navegação direta para a página da chave.
- **Filtros Avançados:** Filtros por nome, estado (UF) e município permanecem disponíveis.

### 4. Detalhes e Ações da Chave
- **Página de Detalhes:** Visualização aprofundada com mapa, status, e histórico de movimentações.
- **Ações Geográficas:** A retirada da chave é condicionada à proximidade do usuário (50m).
- **Registro de Atividades:** Ações para registrar retirada, uso e devolução da chave.

### 5. IA Contextual (Chatbot por Chave)
- **Chatbot Específico:** Um chatbot de IA está disponível na página de detalhes de cada chave.
- **Guia para o Usuário:** Mensagem de boas-vindas com exemplos de perguntas.
- **Indicador de Carregamento:** Feedback visual de "digitando..." enquanto a IA processa.

### 6. Gerenciamento de Chaves (Admin)
- **Adição de Novas Chaves:** A página de administração permite o cadastro de novas chaves no sistema.

### 7. Identidade Visual
- **Tema Customizado:** A aplicação utiliza um tema customizado com uma paleta de cores roxo, azul e branco, garantindo uma identidade visual única e consistente.

---

## Plano Atual (Concluído)

- **Tarefa:** Melhorar a exibição das chaves na página inicial com um layout de cards mais dinâmico e informativo.
- **Status:** Concluído.
- **Passos Executados:**
  1. **Redesenho para Grade de Cards:** Substituí a lista de chaves em `src/pages/Home.jsx` por uma grade de cards responsiva.
  2. **Criação de Cards Detalhados:** Cada card agora mostra o nome, status (com cor e ícone), localização e a data da última atualização da chave.
  3. **Funcionalidade de Data:** Adicionei uma função para formatar e exibir a data do último evento no histórico da chave.
  4. **Botão de Ação:** Incluí um botão "Ver Detalhes" em cada card para navegação rápida.
