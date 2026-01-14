import { env } from "#env";
import { Client as DiscordClient, EmbedBuilder, TextChannel } from "discord.js";
import { TelegramClient } from "telegram";
import { NewMessage } from "telegram/events";
import { StringSession } from "telegram/sessions";

let telegramClient: TelegramClient | null = null;

export async function sendMessageToTelegram(text: string) {
    if (!telegramClient) {
        throw new Error("Telegram ainda não está conectado! Aguarde o bot iniciar.");
    }
    if (!env.TELEGRAM_TARGET_CHAT_ID) {
        throw new Error("ID do chat alvo não configurado no .env");
    }
    
    await telegramClient.sendMessage(env.TELEGRAM_TARGET_CHAT_ID, { message: text });
}

export async function startTelegramMonitor(discordClient: DiscordClient) {
    if (telegramClient) return; 

    console.log("🔄 Iniciando conexão com Telegram...");

    const session = new StringSession(env.TELEGRAM_SESSION);
    telegramClient = new TelegramClient(session as unknown as any, env.TELEGRAM_API_ID, env.TELEGRAM_API_HASH, {
        connectionRetries: 5,
    });

    await telegramClient.connect();
    console.log("✅ Telegram Conectado com Sucesso!");

    console.log("📂 Carregando lista de chats para cache...");
    await telegramClient.getDialogs({}); 
    console.log("📂 Cache atualizado.");

    telegramClient.addEventHandler(async (event: any) => {
        const message = event.message;

        // Ignora mensagens enviadas por você mesmo
        if (message.out) return;

        const chat = await message.getChat();

        // Filtro de Segurança
        if (env.TELEGRAM_TARGET_CHAT_ID && chat.id.toString() !== env.TELEGRAM_TARGET_CHAT_ID.toString()) {
            return; 
        }

        // --- LÓGICA DE DETECÇÃO DE PROMOÇÃO ---
        const text = message.text || "";

        // 1. Lógica de Download da Imagem
        // O GramJS baixa a mídia como um Buffer (dados brutos na memória)
        let imageBuffer: Buffer | null = null;
        
        if (message.media) {
            console.log("📸 Mídia detectada, baixando...");
            const mediaData = await message.downloadMedia();
            
            if (mediaData && Buffer.isBuffer(mediaData)) {
                imageBuffer = mediaData;
            }
        }
        
        // Palavras-chave que indicam que é uma promoção (pode adicionar mais)
        const keywords = ["R$", "http", "https", "%", "OFF", "Desconto", "Oferta", "Reais", "Cupom"];
        
        // Verifica se o texto contém alguma das palavras-chave (case insensitive)
        const isPromotion = keywords.some(keyword => text.toLowerCase().includes(keyword.toLowerCase()));

        // Enviar a resposta para o Discord
        if (env.DISCORD_CHANNEL_ID) {
            const channel = discordClient.channels.cache.get(env.DISCORD_CHANNEL_ID) as TextChannel;
            if (channel) {

                // Prepara os arquivos para envio (se houver imagem)
                // O nome "promo.jpg" é importante para referenciar no Embed depois
                const filesToSend = imageBuffer ? [{ attachment: imageBuffer, name: 'promo.jpg' }] : [];
                
                if (isPromotion) {
                    // ESTILO 1: É PROMOÇÃO (EMBED BONITO)
                    const embed = new EmbedBuilder()
                        .setTitle("🔥 Nova Oportunidade Encontrada!")
                        .setDescription(text.substring(0, 4096)) // Limite de caracteres do Discord
                        .setColor("#FF0000") // Vermelho chamativo (ou use Colors.Gold)
                        .setTimestamp()
                        .setFooter({ text: "Monitoramento em Tempo Real" });

                    // Se tiver imagem, anexamos ela visualmente dentro do Embed
                    if (imageBuffer) {
                        embed.setImage('attachment://promo.jpg');
                    }

                    await channel.send({ 
                        embeds: [embed], 
                        files: filesToSend // O arquivo real vai aqui
                    }).catch(console.error);

                } else {
                    // Mensagem de sistema normal
                    await channel.send({ 
                        content: `🤖 **Sistema:** ${text}`,
                        files: filesToSend 
                    }).catch(console.error);
                }
            }
        }

    }, new NewMessage({}) as any);
}