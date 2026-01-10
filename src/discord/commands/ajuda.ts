import { createCommand } from "#base";
import { ApplicationCommandType, EmbedBuilder } from "discord.js";

createCommand({
    name: "ajuda",
    description: "Exibe o painel de controle e comandos disponíveis",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        
        // Construção da "caixinha bacana" (Embed)
        const embed = new EmbedBuilder()
            .setTitle("🤑 MONITORAMENTO DE PROMOS")
            .setDescription("Aqui estão as ferramentas para usar o bot: \n")
            .setColor("#0099ff") // Cor da barra lateral (Hex code)
            .setThumbnail(interaction.client.user?.displayAvatarURL() || null) // Ícone do bot
            .addFields(
                { 
                    name: "➕ `/adicionar [produto]`", 
                    value: "Adiciona um novo item à lista de monitoramento.", 
                    inline: false 
                },
                { 
                    name: "🗑️ `/remover [produto]`", 
                    value: "Remove um item específico da lista.", 
                    inline: false 
                },
                { 
                    name: "📋 `/listar`", 
                    value: "Exibe todos os produtos sendo monitorados atualmente.", 
                    inline: false 
                },
                { 
                    name: "🧹 `/limpar`", 
                    value: "Remove **todos** os produtos da lista (Cuidado!).", 
                    inline: false 
                },
                { 
                    name: "🔄 `/renovar`", 
                    value: "Força a renovação do ciclo de busca.", 
                    inline: false 
                }
            )
            .setFooter({ 
                text: "Sistema de Integração Telegram <-> Discord", 
                iconURL: interaction.user.displayAvatarURL() 
            })
            .setTimestamp(); // Adiciona a hora atual no rodapé

        // Responde com o embed (note que usamos 'embeds' no plural, pois é um array)
        await interaction.reply({ 
            embeds: [embed],
            // ephemeral: true // Só você vê a ajuda (opcional, remova se quiser público)
        });
    }
});