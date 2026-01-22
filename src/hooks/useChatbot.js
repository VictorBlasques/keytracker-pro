const useChatbot = () => {
  const getResponse = async (input, context) => {
    const url = 'https://us-central1-seguranca-patrimonial-385514.cloudfunctions.net/keysTrackerGemini';

    // O corpo da requisição agora envia apenas o texto e o id da chave,
    // conforme a especificação do backend.
    const requestBody = {
      texto: input,
      id: context?.id, 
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
        return "Desculpe, estou com problemas para me conectar ao cérebro da nossa IA. Por favor, tente novamente mais tarde.";
      }

      const data = await response.json();

      return data?.resposta || "Não recebi uma resposta válida da IA.";

    } catch (error) {
      console.error("Erro crítico ao chamar a IA do chatbot:", error);
      return "Ocorreu um erro crítico ao tentar obter uma resposta. Por favor, verifique o console para mais detalhes.";
    }
  };

  return { getResponse };
};

export default useChatbot;
