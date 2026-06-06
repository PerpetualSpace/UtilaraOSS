import {
  Client,
  GatewayIntentBits,
  Collection,
} from "discord.js";
import { Logger } from "./utils/Logger";
import { Database } from "./utils/Database";
import { PluginManager } from "./core/PluginManager";
import { EventHandler } from "./core/EventHandler";
import { CommandHandler } from "./core/CommandHandler";
import { BotConfig } from "./types/BotConfig";
import { BotCommand } from "./types/BotCommand";

// [REMOVED] Music WebSocket server import — real-time dashboard communication layer

export class MiniMCBot extends Client {
  public logger: Logger;
  public database: Database;
  public config: BotConfig;
  public commands: Collection<string, BotCommand>;
  public pluginManager: PluginManager;
  public eventHandler: EventHandler;
  public commandHandler: CommandHandler;

  // [REMOVED] Music WebSocket server instance
  // [REMOVED] Premium licensing system — guild subscription state, license keys, data file path

  constructor(config: BotConfig) {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.AutoModerationConfiguration,
        GatewayIntentBits.AutoModerationExecution,
      ],
    });

    this.setMaxListeners(50);

    this.config = config;
    this.logger = new Logger(config.debug || false);
    this.database = Database.getInstance(this.logger);
    this.commands = new Collection();

    // [REMOVED] Premium system initialization

    this.pluginManager = new PluginManager(this);
    this.eventHandler = new EventHandler(this);
    this.commandHandler = new CommandHandler(this);
  }

  public async initialize(): Promise<void> {
    try {
      this.logger.info("Initializing bot...");

      await this.database.initializeTables();

      // [REMOVED] Load premium guild data from database

      this.eventHandler.setup();

      // [REMOVED] Register global commands (premium management, etc.)

      await this.pluginManager.loadPlugins();

      await this.login(this.config.token);

      // [REMOVED] Music WebSocket server startup on ClientReady
    } catch (error) {
      this.logger.error("Failed to initialize bot", error);
      throw error;
    }
  }

  public async shutdown(): Promise<void> {
    this.logger.warn("Shutting down bot...");

    // [REMOVED] Music WebSocket server cleanup

    await this.pluginManager.unloadAll();
    this.eventHandler.cleanup();
    await this.database.close();
    this.destroy();

    this.logger.success("Bot shut down successfully");
  }

  /**
   * Stub — returns 0 in the open-source core.
   * Production bot checks active premium subscriptions.
   */
  public getPremiumGuildCount(): number {
    return 0;
  }

  /**
   * Stub — always returns false in the open-source core.
   * Production bot verifies guild premium status via external licensing API.
   */
  public async hasPremium(_guildId: string): Promise<boolean> {
    return false;
  }

  // [REMOVED] Premium system (not included in open-source release):
  //   setPremium()            — activate/deactivate premium for a guild
  //   loadPremiumData()       — load premium state from database on startup
  //   verifyLicenseStatus()   — validate license against external API
  //   validateLicenseHash()   — anti-tamper hash verification
  //   validateLicenseKey()    — full license activation flow
  //   registerGlobalCommands() — registers /premium slash commands
  //   handlePremiumEnable()   — license key activation handler
  //   handlePremiumCheck()    — premium status display handler
}
