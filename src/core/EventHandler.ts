import { MiniMCBot } from "../MiniMCBot";
import {
  Events,
  Interaction,
  Message,
  ActivityType,
  PresenceStatusData,
  Guild,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";

interface StatusConfig {
  type?:
    | "Playing"
    | "Streaming"
    | "Listening"
    | "Watching"
    | "Competing"
    | "Custom";
  name: string;
  url?: string;
}

export class EventHandler {
  private bot: MiniMCBot;
  private statusCycle: StatusConfig[] = [];
  private currentStatusIndex = 0;
  private statusInterval?: NodeJS.Timeout;
  
  private boundHandlers: {
    onReady: () => Promise<void>;
    onInteractionCreate: (interaction: Interaction) => Promise<void>;
    onMessageCreate: (message: Message) => Promise<void>;
    onGuildCreate: (guild: Guild) => Promise<void>;
    onError: (error: Error) => void;
  };

  constructor(bot: MiniMCBot) {
    this.bot = bot;
    this.boundHandlers = {
      onReady: this.onReady.bind(this),
      onInteractionCreate: this.onInteractionCreate.bind(this),
      onMessageCreate: this.onMessageCreate.bind(this),
      onGuildCreate: this.onGuildCreate.bind(this),
      onError: this.onError.bind(this),
    };
    this.parseStatusConfig();
  }

  public setup(): void {
    this.bot.once(Events.ClientReady, this.boundHandlers.onReady);
    this.bot.on(Events.InteractionCreate, this.boundHandlers.onInteractionCreate);
    this.bot.on(Events.MessageCreate, this.boundHandlers.onMessageCreate);
    this.bot.on(Events.GuildCreate, this.boundHandlers.onGuildCreate);
    this.bot.on(Events.Error, this.boundHandlers.onError);
  }

  public cleanup(): void {
    this.bot.off(Events.InteractionCreate, this.boundHandlers.onInteractionCreate);
    this.bot.off(Events.MessageCreate, this.boundHandlers.onMessageCreate);
    this.bot.off(Events.GuildCreate, this.boundHandlers.onGuildCreate);
    this.bot.off(Events.Error, this.boundHandlers.onError);
    this.stopStatusCycle();
  }

  private parseStatusConfig(): void {
    const statusCycle = process.env.STATUS_CYCLE;

    if (!statusCycle || statusCycle.trim() === "") {
      const status = process.env.STATUS || "with plugins";
      this.statusCycle = [{ type: "Playing", name: status }];
      return;
    }

    const entries = statusCycle.split(",").map((s) => s.trim());

    for (const entry of entries) {
      const parts = entry.split("|").map((p) => p.trim());

      if (parts.length === 1) {
        this.statusCycle.push({ type: "Playing", name: parts[0] });
      } else if (parts.length === 2) {
        this.statusCycle.push({
          type: parts[0] as any,
          name: parts[1],
        });
      } else if (parts.length === 3) {
        this.statusCycle.push({
          type: parts[0] as any,
          name: parts[1],
          url: parts[2],
        });
      }
    }

    if (this.statusCycle.length === 0) {
      this.statusCycle = [
        { type: "Playing", name: process.env.STATUS || "with plugins" },
      ];
    }
  }

  private getActivityType(type: string): ActivityType {
    const typeMap: { [key: string]: ActivityType } = {
      Playing: ActivityType.Playing,
      Streaming: ActivityType.Streaming,
      Listening: ActivityType.Listening,
      Watching: ActivityType.Watching,
      Competing: ActivityType.Competing,
      Custom: ActivityType.Custom,
    };
    return typeMap[type] || ActivityType.Playing;
  }

  private updateStatus(): void {
    if (!this.bot.user || this.statusCycle.length === 0) return;

    const status = this.statusCycle[this.currentStatusIndex];
    const presenceStatus = (process.env.PRESENCE_STATUS ||
      "online") as PresenceStatusData;

    let statusName = status.name;
    statusName = statusName.replace(
      "{servers}",
      this.bot.guilds.cache.size.toString()
    );
    statusName = statusName.replace(
      "{users}",
      this.bot.users.cache.size.toString()
    );
    statusName = statusName.replace(
      "{premium}",
      this.bot.getPremiumGuildCount().toString()
    );

    const activity: any = {
      name: statusName,
      type: this.getActivityType(status.type || "Playing"),
    };

    if (status.url && status.type === "Streaming") {
      activity.url = status.url;
    }

    this.bot.user.setPresence({
      activities: [activity],
      status: presenceStatus,
    });

    this.currentStatusIndex =
      (this.currentStatusIndex + 1) % this.statusCycle.length;
  }

  private startStatusCycle(): void {
    this.updateStatus();

    if (this.statusCycle.length > 1) {
      const intervalSeconds = parseInt(
        process.env.STATUS_CYCLE_INTERVAL || "60"
      );
      const intervalMs = intervalSeconds * 1000;

      this.statusInterval = setInterval(() => {
        this.updateStatus();
      }, intervalMs);

      this.bot.logger.info(
        `Status cycling enabled: ${this.statusCycle.length} statuses every ${intervalSeconds}s`
      );
    }
  }

  private stopStatusCycle(): void {
    if (this.statusInterval) {
      clearInterval(this.statusInterval);
      this.statusInterval = undefined;
    }
  }

  private async onReady(): Promise<void> {
    if (!this.bot.user) return;

    this.bot.logger.divider();
    this.bot.logger.ready(`Logged in as ${this.bot.user.tag}`);
    this.bot.logger.info(
      `Connected to ${this.bot.guilds.cache.size} server(s)`
    );
    this.bot.logger.info(`Serving ${this.bot.users.cache.size} users`);
    this.bot.logger.divider();

    this.startStatusCycle();
  }

  private async onInteractionCreate(interaction: Interaction): Promise<void> {
    if (interaction.isChatInputCommand()) {
      await this.bot.commandHandler.handleSlashCommand(interaction);
    } else if (interaction.isButton()) {
      // Handle button interactions
    } else if (interaction.isStringSelectMenu()) {
      // Handle select menu interactions
    }
  }

  private async onMessageCreate(message: Message): Promise<void> {
    if (message.author.bot) return;

    if (this.bot.config.prefix) {
      await this.bot.commandHandler.handlePrefixCommand(message);
    }
  }

  private async onGuildCreate(guild: Guild): Promise<void> {
    this.bot.logger.info(`Joined new guild: ${guild.name} (${guild.id})`);

    const myBotMember = guild.members.me;
    if (!myBotMember) {
      this.bot.logger.warn(`Could not find bot member in guild ${guild.id}`);
      return;
    }

    const hasAdmin = myBotMember.permissions.has(PermissionFlagsBits.Administrator);

    if (!hasAdmin) {
      this.bot.logger.warn(`Bot lacks Administrator permissions in ${guild.name} (${guild.id})`);
      
      try {
        const owner = await guild.fetchOwner();
        
        const warningEmbed = new EmbedBuilder()
          .setColor(0xFF6B6B)
          .setTitle("⚠️ Missing Administrator Permissions")
          .setDescription(
            `Thank you for inviting me to **${guild.name}**!\n\n` +
            `However, I've detected that I don't have **Administrator** permissions in your server.\n\n` +
            `Many features require elevated permissions to function properly.\n\n` +
            `**Please consider granting Administrator or an equivalent role.**`
          )
          .addFields(
            {
              name: "Guild Information",
              value: `\`\`\`${guild.name}\`\`\``,
              inline: true
            },
            {
              name: "Guild ID",
              value: `\`\`\`${guild.id}\`\`\``,
              inline: true
            }
          )
          .setTimestamp();

        await owner.send({ embeds: [warningEmbed] });
        this.bot.logger.success(`Sent permission warning DM to owner of ${guild.name} (${guild.id})`);
      } catch (error) {
        this.bot.logger.error(
          `Failed to send permission warning DM to owner of ${guild.name} (${guild.id})`,
          error
        );
      }
    } else {
      this.bot.logger.success(`Bot has Administrator permissions in ${guild.name} (${guild.id})`);
    }
  }

  private onError(error: Error): void {
    this.bot.logger.error("Discord client error:", error);
  }
}
