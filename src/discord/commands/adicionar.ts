import { createCommand } from "#base";
import { ApplicationCommandType, ApplicationCommandOptionType } from "discord.js";
import { sendMessageToTelegram } from "../../functions/telegramListener.js";

createCommand({
    name: "adicionar",
    description: "Envia um produto para o monitoramento no Telegram",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "produto",
            description: "Nome do produto (ex: ps5, xbox)",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    async run(interaction) {
        const produto = interaction.options.getString("produto", true);

        // MUDANÇA 1: Removemos { flags: ["Ephemeral"] }. 
        // Agora a resposta é pública e visível para todos no canal.
        await interaction.deferReply({});

        try {
            await sendMessageToTelegram(`/adicionar ${produto}`);

            // MUDANÇA 2: Removemos o deleteReply().
            // Editamos a mensagem para confirmar que o comando saiu do Discord.
            await interaction.editReply({
                content: `📤 **Solicitação Enviada:** \`/adicionar ${produto}\``
            });

        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content: `❌ **Erro:** Falha ao enviar.\n${error instanceof Error ? error.message : "Erro desconhecido"}`
            });
        }
    }
});