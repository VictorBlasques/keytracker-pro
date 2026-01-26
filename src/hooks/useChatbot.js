const useChatbot = () => {
  const getResponse = async (input, context) => {
    const url = 'https://us-central1-seguranca-patrimonial-385514.cloudfunctions.net/keysTrackerGemini';

    const requestBody = {
      texto: input,
      dadosChave: context,
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`A requisição para a IA falhou: ${response.status} - ${errorText}`);
        // Retorna uma mensagem de erro clara para o componente de UI
        return "Desculpe, estou com problemas para me conectar ao cérebro da nossa IA.";
      }

      const data = await response.json();

      // Retorna APENAS a resposta da IA. Se a chave 'resposta' não existir, retornará undefined.
      // Isso permite que o componente de UI lide com o caso de uma resposta vazia.
      return data?.resposta;

    } catch (error) {
      console.error("Erro crítico ao chamar a IA do chatbot:", error);
      return "Ocorreu um erro crítico ao tentar obter uma resposta.";
    }
  };

  return { getResponse };
};

export default useChatbot;
