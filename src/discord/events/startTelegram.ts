import { createEvent } from "#base"; 
import { startTelegramMonitor } from "../../functions/telegramListener.js";
import { Events } from "discord.js";

export default createEvent({
    name: "Telegram Starter",
    event: Events.ClientReady, // MUDANÇA 1: Usando o nome atualizado do evento
    once: true,     // Executa apenas uma vez
    async run(client) { // MUDANÇA 2: A palavra mágica 'async' evita o crash
        // Agora o framework sabe que isso é uma promessa e pode esperar
        await startTelegramMonitor(client).catch(err => {
            console.error("Erro fatal no Telegram:", err);
        });
    },
});