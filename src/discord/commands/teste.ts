import { createCommand } from "#base";
import { brBuilder, createEmbed } from "@magicyan/discord";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "teste",
    description: "teste command",
    type: ApplicationCommandType.ChatInput,
    async run(interaction){
        const embed = createEmbed({
            color: constants.colors.success,
            description: brBuilder(
                "# Comando de Teste",
                "Descrição do comando de teste."
            )
        });
        await interaction.reply({
            flags: ["Ephemeral"], // Mensagem visível apenas para o usuário que executou o comando
            embeds: [embed]
         });
    }
});