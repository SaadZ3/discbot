import { createCommand } from "#base";
import { ApplicationCommandType } from "discord.js";
import { sendMessageToTelegram } from "../../functions/telegramListener.js";

createCommand({
    name: "limpar",
    description: "Remove todos os produtos da lista de monitoramento",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        await interaction.deferReply({});

        try {
            // Dispara o comando destrutivo
            await sendMessageToTelegram("/limpar");

            await interaction.editReply({
                content: `🧹 **Solicitação de Limpeza Enviada:** \`/limpar\``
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