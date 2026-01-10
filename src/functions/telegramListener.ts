import { env } from "#env";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { NewMessage } from "telegram/events";
import { Client as DiscordClient, TextChannel } from "discord.js";

// Variável para guardar o cliente e não reconectar à toa
let telegramClient: TelegramClient | null = null;

export async function startTelegramMonitor(discordClient: DiscordClient) {
    if (telegramClient) return; // Já está rodando

    console.log("🔄 Iniciando conexão com Telegram...");

    const session = new StringSession(env.TELEGRAM_SESSION);
    telegramClient = new TelegramClient(session, env.TELEGRAM_API_ID, env.TELEGRAM_API_HASH, {
        connectionRetries: 5,
    });

    // Conecta sem pedir input, pois já temos a session
    await telegramClient.connect();
    console.log("✅ Telegram Conectado com Sucesso!");

    // Evento: Nova Mensagem
    telegramClient.addEventHandler(async (event: any) => {
        const message = event.message;
        const chat = await message.getChat();

        // 🔍 DEBUG: Ajuda a descobrir o ID do grupo
        // Quando seu bot rodar, mande uma mensagem no grupo que quer monitorar e olhe o terminal
        console.log(`Mensagem recebida de: ${chat.title} | ID: ${chat.id.toString()}`);

        // Filtro de Segurança: Só processa se for do grupo alvo (se definido no .env)
        // Se env.TELEGRAM_TARGET_CHAT_ID não estiver definido, ele ignora o filtro (CUIDADO)
        if (env.TELEGRAM_TARGET_CHAT_ID && chat.id.toString() !== env.TELEGRAM_TARGET_CHAT_ID.toString()) {
            return; 
        }

        // Filtro de Conteúdo (Opcional): Ignorar mensagens sem links ou preços
        // if (!message.text.includes("http") && !message.text.includes("R$")) {
        //     return;
        // }

        // Enviar para o Discord
        if (env.GUILD_ID) {
            const channel = discordClient.channels.cache.get(env.GUILD_ID) as TextChannel;
            if (channel) {
                // Aqui você pode formatar um Embed bonitão depois
                channel.send(`🚨 **Oferta Detectada no Telegram!**\n\n${message.text}\n\n*Origem: ${chat.title}*`);
            } else {
                console.log("Canal do Discord não encontrado. Verifique o ID.");
            }
        }

    }, new NewMessage({}));
}