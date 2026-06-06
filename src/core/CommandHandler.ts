import { MiniMCBot } from "../MiniMCBot";
import {
  ChatInputCommandInteraction,
  Message,
  REST,
  Routes,
  MessageFlags,
} from "discord.js";
import { BotCommand } from "../types/BotCommand";

export class CommandHandler {
  private bot: MiniMCBot;

  constructor(bot: MiniMCBot) {
    this.bot = bot;
  }

  public registerCommand(command: BotCommand): void {
    this.bot.commands.set(command.data.name, command);
  }

  public unregisterCommand(commandName: string): boolean {
    return this.bot.commands.delete(commandName);
  }

  public async registerSlashCommands(): Promise<void> {
    try {
      if (!this.bot.user) {
        this.bot.logger.error("Bot user not available");
        return;
      }

      this.bot.logger.info("Registering slash commands...");

      const commands = Array.from(this.bot.commands.values()).map((cmd) =>
        cmd.data.toJSON()
      );

      const rest = new REST({ version: "10" }).setToken(this.bot.config.token);

      if (this.bot.config.guildId) {
        await rest.put(
          Routes.applicationGuildCommands(
            this.bot.user.id,
            this.bot.config.guildId
          ),
          { body: commands }
        );
        this.bot.logger.success(
          `Registered ${commands.length} guild command(s)`
        );
      } else {
        await rest.put(Routes.applicationCommands(this.bot.user.id), {
          body: commands,
        });
        this.bot.logger.success(
          `Registered ${commands.length} global command(s)`
        );
      }
    } catch (error) {
      this.bot.logger.error("Failed to register slash commands:", error);
    }
  }

  public async handleSlashCommand(
    interaction: ChatInputCommandInteraction
  ): Promise<void> {
    const command = this.bot.commands.get(interaction.commandName);

    if (!command) {
      await interaction.reply({
        content: "Unknown command!",
        flags: [MessageFlags.Ephemeral],
      });
      return;
    }

    try {
      await command.execute(interaction, this.bot);
    } catch (error) {
      this.bot.logger.error(
        `Error executing command ${interaction.commandName}`,
        error
      );

      const errorMessage = "There was an error executing this command!";

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: errorMessage,
          flags: [MessageFlags.Ephemeral],
        });
      } else {
        await interaction.reply({
          content: errorMessage,
          flags: [MessageFlags.Ephemeral],
        });
      }
    }
  }

  public async handlePrefixCommand(message: Message): Promise<void> {
    if (!this.bot.config.prefix) return;

    const prefix = this.bot.config.prefix;
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift()?.toLowerCase();

    if (!commandName) return;

    const command = this.bot.commands.get(commandName);
    if (!command || !command.executePrefix) return;

    try {
      await command.executePrefix(message, args, this.bot);
    } catch (error) {
      this.bot.logger.error(
        `Error executing prefix command ${commandName}`,
        error
      );
      await message.reply("There was an error executing this command!");
    }
  }
}
