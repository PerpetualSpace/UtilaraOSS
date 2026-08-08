# Utilara Core

A modular Discord bot framework built with TypeScript and discord.js. This is the open-source skeleton that powers [Utilara](https://utilara.net) — build your own plugins on top of it.

## Structure

```
src/
├── index.ts              # Entry point
├── MiniMCBot.ts          # Bot client class
├── core/
│   ├── Plugin.ts         # Base plugin class
│   ├── PluginManager.ts  # Plugin loader
│   ├── CommandHandler.ts # Slash & prefix command handling
│   └── EventHandler.ts   # Core Discord event wiring
├── types/
│   ├── BotCommand.ts     # Command interface
│   └── BotConfig.ts      # Config interface
├── utils/
│   ├── Database.ts       # MySQL connection pool
│   └── Logger.ts         # Console + file logger
└── plugins/              # Drop your plugins here
```

## Setup

```bash
npm install
cp env.example .env       # Fill in your bot token and database credentials
npm run dev               # Development with ts-node
npm run build && npm start # Production
```

## Creating a Plugin

Create a folder in `src/plugins/` with an `index.ts` that default-exports a class extending `Plugin`:

```typescript
import { Plugin } from "../../core/Plugin";
import { MiniMCBot } from "../../MiniMCBot";

export default class MyPlugin extends Plugin {
  public name = "my-plugin";
  public version = "1.0.0";
  public description = "Does something cool";

  constructor(bot: MiniMCBot) {
    super(bot);
  }

  public async initializeDatabase(): Promise<void> {
    // Create your tables here
  }

  public async onLoad(): Promise<void> {
    // Register commands, event listeners, etc.
  }

  public async onUnload(): Promise<void> {
    // Cleanup listeners, intervals, etc.
  }
}
```

The `PluginManager` auto-discovers and loads every subdirectory in `src/plugins/` on startup.

## Requirements

- Node.js 18+
- MySQL/MariaDB
- A Discord bot token

## License

MIT

## Star History

## Star History

<a href="https://www.star-history.com/?repos=PerpetualSpace%2FUtilaraOSS%2CUtilaraOSS%2FUtilaraOSS&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=PerpetualSpace/UtilaraOSS%2CUtilaraOSS/UtilaraOSS&type=date&theme=dark&legend=bottom-right&sealed_token=KbHHMHCmKyOxRo5CFwx0DAXymc0PPw5IzJXp9vRMJnCXWt9dE6y01TNej6eKELYqjyucAr18KGXC7sQDl5uHOELW09NqDkKuzrnf1fRD0kYTzTjeK1tDEuCLrG39t4rz7JeVu_R9bc3UrwJoFxwM8UjQIYvW1-7PWyh5sxMOTd6eM2ZSqdRQnx4zVMDx" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=PerpetualSpace/UtilaraOSS%2CUtilaraOSS/UtilaraOSS&type=date&legend=bottom-right&sealed_token=KbHHMHCmKyOxRo5CFwx0DAXymc0PPw5IzJXp9vRMJnCXWt9dE6y01TNej6eKELYqjyucAr18KGXC7sQDl5uHOELW09NqDkKuzrnf1fRD0kYTzTjeK1tDEuCLrG39t4rz7JeVu_R9bc3UrwJoFxwM8UjQIYvW1-7PWyh5sxMOTd6eM2ZSqdRQnx4zVMDx" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=PerpetualSpace/UtilaraOSS%2CUtilaraOSS/UtilaraOSS&type=date&legend=bottom-right&sealed_token=KbHHMHCmKyOxRo5CFwx0DAXymc0PPw5IzJXp9vRMJnCXWt9dE6y01TNej6eKELYqjyucAr18KGXC7sQDl5uHOELW09NqDkKuzrnf1fRD0kYTzTjeK1tDEuCLrG39t4rz7JeVu_R9bc3UrwJoFxwM8UjQIYvW1-7PWyh5sxMOTd6eM2ZSqdRQnx4zVMDx" />
 </picture>
</a>
