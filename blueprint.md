# Blueprint do Projeto: KeyTracker Pro

## Visão Geral

O KeyTracker Pro é uma aplicação web moderna, desenvolvida em React, para o gerenciamento e rastreamento de chaves físicas em tempo real. A ferramenta permite que os usuários localizem chaves, verifiquem seu status e visualizem um histórico detalhado de movimentações. A autenticação é gerenciada pelo Firebase, e uma IA contextual (chatbot) está integrada para responder a perguntas específicas sobre cada chave, proporcionando uma experiência de usuário rica e interativa.

---

## Funcionalidades Implementadas

### 1. Autenticação e Segurança
- **Login Centralizado:** Apenas usuários existentes podem fazer login.
- **Criação de Usuários pelo Admin:** Cadastro de novos usuários exclusivo da área de Administração (`/admin`).
- **Rotas Protegidas:** Acesso restrito às páginas principais apenas para usuários autenticados.
- **Logout:** Encerramento seguro da sessão.

### 2. Dashboard de Inteligência
- **Layout Otimizado:** O dashboard (`/dashboard`) possui um layout aprimorado, com os principais gráficos na parte superior e um mapa em destaque na parte inferior.
- **Gráfico de Status:** Um gráfico de pizza exibe a proporção de chaves "Disponíveis" vs. "Em Uso".
- **Gráfico de Distribuição:** Um gráfico de barras mostra a quantidade de chaves por município.
- **Mapa de Visão Geral Amplo:** Um mapa Leaflet interativo e de grande dimensão exibe todas as chaves, com marcadores coloridos indicando o status em tempo real.

### 3. Visualização e Filtragem de Chaves
- **Listagem e Mapa:** A página inicial exibe as chaves em uma lista e em um mapa interativo.
- **Filtros Avançados:** Filtros por nome, estado (UF) e município.
- **Status Visual:** Indicadores coloridos para status "Disponível" ou "Em Uso".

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

---

## Plano Atual (Concluído)

- **Tarefa:** Melhorar o layout da página de dashboard.
- **Status:** Concluído.
- **Passos Executados:**
  1. **Reorganização do Layout:** O grid do Material-UI foi ajustado em `src/pages/Dashboard.jsx`.
  2. **Agrupamento de Gráficos:** Os gráficos de status (pizza) e distribuição (barras) foram alinhados lado a lado na seção superior.
  3. **Destaque ao Mapa:** A altura do mapa foi aumentada para `600px` e ele foi posicionado para ocupar toda a largura da seção inferior, otimizando a visualização.
