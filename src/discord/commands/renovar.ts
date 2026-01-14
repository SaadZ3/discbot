import { createCommand } from "#base";
import { ApplicationCommandType } from "discord.js";
import { sendMessageToTelegram } from "../../functions/telegramListener.js";

createCommand({
    name: "renovar",
    description: "Solicita a renovação do ciclo de monitoramento no Telegram",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        // Feedback visual imediato para evitar timeout do Discord (3s)
        await interaction.deferReply({});

        try {
            // Envia o comando para o Telegram
            await sendMessageToTelegram("/renovar");

            // Confirma o envio, delegando a resposta real ao listener
            await interaction.editReply({
                content: `🔄 **Renovando, aguarde... **`
            });
            setTimeout(() => {
                interaction.deleteReply()
                    .catch(err => console.error("Não foi possível apagar a mensagem de limpeza:", err));
            }, 4000)

        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content: `❌ **Erro:** Falha ao enviar solicitação.\n${error instanceof Error ? error.message : "Erro desconhecido"}`
            });
        }
    }
});