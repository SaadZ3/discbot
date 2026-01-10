import { validateEnv } from "@constatic/base";
import { z } from "zod";
import "./constants.js";

export const env = await validateEnv(z.looseObject({
    BOT_TOKEN: z.string("Discord Bot Token is required").min(1),
    WEBHOOK_LOGS_URL: z.url().optional(),
    
    GUILD_ID: z.string().optional(),
    DISCORD_CHANNEL_ID: z.string({ message: "Defina o ID do canal de destino no .env" }).min(1),

    GROQ_API_KEY: z.string({ message: "Precisa da chave da Groq!" }).min(1),

    // Novas variáveis do Telegram
    TELEGRAM_API_ID: z.string().transform(Number), // Transforma string em numero automaticamente
    TELEGRAM_API_HASH: z.string(),
    TELEGRAM_SESSION: z.string(),
    TELEGRAM_TARGET_CHAT_ID: z.string().transform(v => Number(v)).optional(), // Opcional por enquanto
    
}));