import { env } from "#env";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import { NewMessage } from "telegram/events";
import { Client as DiscordClient, TextChannel } from "discord.js";

let telegramClient: TelegramClient | null = null;

export async function sendMessageToTelegram(text: string) {
    if (!telegramClient) {
        throw new Error("Telegram ainda não está conectado! Aguarde o bot iniciar.");
    }
    if (!env.TELEGRAM_TARGET_CHAT_ID) {
        throw new Error("ID do chat alvo não configurado no .env");
    }
    
    // Tenta enviar. Se der erro de entidade, é porque o cache falhou, mas o getDialogs abaixo deve prevenir isso.
    await telegramClient.sendMessage(env.TELEGRAM_TARGET_CHAT_ID, { message: text });
}

export async function startTelegramMonitor(discordClient: DiscordClient) {
    if (telegramClient) return; 

    console.log("🔄 Iniciando conexão com Telegram...");

    const session = new StringSession(env.TELEGRAM_SESSION);
    telegramClient = new TelegramClient(session, env.TELEGRAM_API_ID, env.TELEGRAM_API_HASH, {
        connectionRetries: 5,
    });

    await telegramClient.connect();
    console.log("✅ Telegram Conectado com Sucesso!");

    // --- A CORREÇÃO ESTÁ AQUI ---
    // Isso popula o cache interno com os chats recentes. 
    // Sem isso, o bot não sabe quem é o ID que você colocou no .env.
    console.log("📂 Carregando lista de chats para cache...");
    await telegramClient.getDialogs({}); 
    console.log("📂 Cache atualizado.");

    telegramClient.addEventHandler(async (event: any) => {
        const message = event.message;

        // Ignora mensagens enviadas pelo próprio bot (evita loop)
        if (message.out) return;

        const chat = await message.getChat();

        // Filtro de Segurança
        if (env.TELEGRAM_TARGET_CHAT_ID && chat.id.toString() !== env.TELEGRAM_TARGET_CHAT_ID.toString()) {
            return; 
        }

        // Enviar a resposta para o Discord
        if (env.DISCORD_CHANNEL_ID) {
            const channel = discordClient.channels.cache.get(env.DISCORD_CHANNEL_ID) as TextChannel;
            if (channel) {
                // Formatação simples para a resposta
                channel.send(`${message.text}`)
                    .catch(err => console.error("Erro ao enviar no Discord:", err));
            }
        }

    }, new NewMessage({}));
}