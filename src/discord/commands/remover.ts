import { createCommand } from "#base";
import { ApplicationCommandType, ApplicationCommandOptionType } from "discord.js";
import { sendMessageToTelegram } from "../../functions/telegramListener.js";

createCommand({
    name: "remover",
    description: "Remove um produto do monitoramento no Telegram",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "produto",
            description: "Nome do produto para remover (ex: ps5)",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    async run(interaction) {
        const produto = interaction.options.getString("produto", true);

        // Mantém a resposta pública (sem flag Ephemeral) para histórico
        await interaction.deferReply({});

        try {
            // Envia o comando inverso para o Telegram
            await sendMessageToTelegram(`/remover ${produto}`);

            // Confirma no chat que o pedido saiu
            await interaction.editReply({
                content: `🗑️ **Solicitação de Remoção Enviada:** \`/remover ${produto}\``
            });

        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content: `❌ **Erro:** Falha ao enviar solicitação.\n${error instanceof Error ? error.message : "Erro desconhecido"}`
            });
        }
    }
});