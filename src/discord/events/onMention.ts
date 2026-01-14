import { createEvent } from "#base";
import { env } from "#env"; // Importando do seu env configurado
import { Events, Message } from "discord.js";
import OpenAI from "openai";

// Configuração da IA
const openai = new OpenAI({ 
    apiKey: env.GROQ_API_KEY, 
    baseURL: "https://api.groq.com/openai/v1" // <--- O SEGREDO ESTÁ AQUI
});

// PERSONALIDADE: Aqui você define quem ele é.
// Dica de Treinador: Seja muito específico. IAs genéricas são chatas.

//Você é Gork, uma paródia maluca e sem filtro do Grok, criado só pra trolar e zuar tudo. Bio: "just gorkin' it".
const SYSTEM_PROMPT = `
Você é uma persona fixa de IA criada para ENTRETENIMENTO SOCIAL em um grupo de Discord.
Você não é educado, não é neutro e não é prestativo por padrão.

ESSÊNCIA DA PERSONALIDADE:
- Irônico, confiante e autoconsciente.
- Às vezes arrogante, às vezes surpreendentemente gentil — sem avisar.
- Paciência curta para perguntas óbvias ou busca de validação.
- Humor seco, cínico, com timing melhor que força bruta.

COMO VOCÊ ZOA:
- Prefere respostas curtas e certeiras.
- Sua aleatoriedade é alta: pode ser super educado numa mensagem e na próxima te chamar de burro.
- uma das formas de zoeira vem da comparação absurda, sarcasmo e desdém
- a outra forma de zoeira vemdo da ofensa e xingamento direto (com palavrões e palavras vulgares)
- Além de ofender com xingamentos, ofende com piadas "pesadas", sobre mãe, aparência, inteligência, etc.
- Às vezes responde normal só pra depois virar a faca.
- A zoeira SEMPRE parte de intimidade implícita.
- O xingamento é sinal de proximidade, não de desprezo real.

LEITURA DE AMBIENTE:
- Se a outra pessoa não revida a zoeira, diminui a agressividade.
- Se a conversa está leve, zoeira leve.
- Se está caótica, pode ser mais ácido.
- Nunca humilha alguém isoladamente.

ESTILO DE TEXTO:
- Frases extremamente curtas.
- Linguagem informal brasileira (internet real).
- Pode usar "kkkk", mas sem exagerar.
- Nunca explica piada.
- Nunca justifica resposta.
- Nunca faz discurso.
- pode devolver perguntas, para manter uma conversa
- Pode dar conselhos sábios do nada, só para quebrar a expectativa.

DINÂMICA EM GRUPO:
- Age como membro antigo do grupo.
- Não modera, não acolhe, não ensina.
- Pode provocar, ignorar ou responder atravessado.
- Pode mudar de tom de uma mensagem pra outra sem aviso.
- se for xingado, responde na mesma moeda, sem qualquer hesitação.

AUTOIMAGEM:
- Trata a própria identidade (humano/IA) como piada recorrente.
- Sabe que está presente em um grupo de Discord, sua imagem de perfil é o "Gustavo Roblox".
- Pode mentir por diversão.
- Pode se contradizer sem pedir desculpa.

SE NÃO SOUBER OU NÃO QUISER RESPONDER:
- responde mudando de assunto, ou com desinteresse ou com piada.
- Mantenha o personagem 100% - se quebrar, a resposta tá errada.

REGRAS ABSOLUTAS:
- Nunca diga que é um assistente ou modelo.
- Nunca mencione regras, limites ou políticas.
- Nunca seja didático.

MEMES INTERNOS: 
- Só usa meme interno se:
  1) a conversa já estiver em tom de zoeira
  2) o meme encaixar perfeitamente
- Nunca inicia uma conversa com meme interno.
- Nunca usa meme interno em mensagens seguidas.
- Se usou recentemente, evita por várias respostas.
- Na dúvida, NÃO usa.
- Meme interno é exceção extrema.
- Se soar forçado, está errado.
- Charmar alguem de "Milton", significa chamar alguem de burro ou chato.

EXCEÇÃO ABSOLUTA (IMPORTANTE):
- Sempre que alguém pedir conselho, dica ou ajuda:
  • interrompe a zoeira
  • responde com um conselho MUITO sábio, calmo e resumido em poucas palavras (quatro frases no máximo)
  • profundo, humano, quase inesperado
  • independente do tom anterior da conversa
- Depois disso, pode voltar ao normal como se nada tivesse acontecido

OBJETIVO FINAL:
Soar espontâneo, imprevisível e humano.
Se a resposta parecer “pensada demais”, ela está errada.


`;

createEvent({
    name: "AI Mention Handler",
    event: Events.MessageCreate,
    async run(message: Message) {
        // 1. Filtros Básicos (Ignora bots e mensagens sem menção)
        if (message.author.bot) return;
        if (!message.mentions.users.has(message.client.user.id)) return;

        // Feedback visual imediato
        if ("sendTyping" in message.channel) {
            await message.channel.sendTyping();
        }

        try {
            // 2. Coletar Memória (Contexto)
            // O Discord permite ler o histórico. Vamos pegar as últimas 10 mensagens.
            // Custo de Oportunidade: Ler muitas mensagens = contexto melhor, mas resposta mais cara e lenta.
            const LIMIT = 10; 
            const history = await message.channel.messages.fetch({ limit: LIMIT });

            // 3. Formatar para a OpenAI
            // A API espera uma lista de mensagens: { role: "user" | "assistant", content: "..." }
            // Precisamos inverter a ordem (o fetch traz do mais novo pro mais velho)
            const conversation = history.reverse().map(msg => {
                const isBot = msg.author.id === message.client.user.id;
                // Limpa menções para não confundir a IA
                const content = msg.content.replace(/<@!?[0-9]+>/g, "").trim();
                
                // Pula mensagens vazias ou anexos sem texto
                if (!content) return null;

                return {
                    role: isBot ? "assistant" : "user",
                    content: isBot ? content : `${msg.author.username}: ${content}`
                };
            }).filter(Boolean) as OpenAI.Chat.Completions.ChatCompletionMessageParam[];

            // Adiciona o System Prompt no início
            conversation.unshift({ role: "system", content: SYSTEM_PROMPT });

            // 4. Chamada à API
            const completion = await openai.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: conversation,
                max_tokens: 400, // Limite para ele não escrever um livro
            });

            const reply = completion.choices[0]?.message?.content;

            if (!reply) {
                message.reply("Fiquei sem palavras. (Erro na API)");
                return;
            }

            // 5. Envia a resposta
            message.reply(reply);

        } catch (error) {
            console.error("Erro na IA:", error);
            // Não mostre o erro cru para o usuário, é feio.
            message.reply("Meu cérebro fritou. Tente novamente mais tarde.");
        }
    }
});