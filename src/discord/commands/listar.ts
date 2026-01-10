import { createCommand } from "#base";
import { ApplicationCommandType } from "discord.js";
import { sendMessageToTelegram } from "../../functions/telegramListener.js";

createCommand({
    name: "listar",
    description: "Solicita a lista de produtos monitorados",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        // Feedback visual imediato para o usuário não achar que travou
        await interaction.deferReply({});

        try {
            // Dispara o comando para o Telegram
            await sendMessageToTelegram("/listar");

            // Confirma o envio. A resposta real virá pelo seu event listener no canal.
            await interaction.editReply({
                content: `Listando, aguarde... `
            });

        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content: `❌ **Erro:** Falha ao conectar.\n${error instanceof Error ? error.message : "Erro desconhecido"}`
            });
        }
    }
});