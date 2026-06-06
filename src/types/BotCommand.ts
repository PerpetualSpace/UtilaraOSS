import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  Message,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from "discord.js";
import { MiniMCBot } from "../MiniMCBot";

export interface BotCommand {
  data:
    | SlashCommandBuilder
    | SlashCommandOptionsOnlyBuilder
    | SlashCommandSubcommandsOnlyBuilder
    | Omit<SlashCommandBuilder, "addSubcommand" | "addSubcommandGroup">;
  execute: (
    interaction: ChatInputCommandInteraction,
    bot: MiniMCBot
  ) => Promise<void>;
  executePrefix?: (
    message: Message,
    args: string[],
    bot: MiniMCBot
  ) => Promise<void>;
}
