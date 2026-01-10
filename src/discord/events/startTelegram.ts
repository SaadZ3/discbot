import { createEvent } from "#base"; 
import { startTelegramMonitor } from "../../functions/telegramListener.js";

export default createEvent({
    name: "Telegram Starter",
    event: "ready", // Executa quando o bot do Discord fica "Ready" (Online)
    once: true,     // Executa apenas uma vez
    run(client) {
        // Inicia o monitoramento do Telegram passando o cliente do Discord
        startTelegramMonitor(client).catch(err => {
            console.error("Erro fatal no Telegram:", err);
        });
    },
});