import * as dotenv from "dotenv";
import chalk from "chalk";
import { MiniMCBot } from "./MiniMCBot";
import { BotConfig } from "./types/BotConfig";

dotenv.config();

console.clear();

console.log("");
console.log(
  chalk.redBright.bold("██╗   ██╗████████╗██╗██╗      █████╗ ██████╗  █████╗ ")
);
console.log(
  chalk.redBright.bold("██║   ██║╚══██╔══╝██║██║     ██╔══██╗██╔══██╗██╔══██╗")
);
console.log(
  chalk.redBright.bold("██║   ██║   ██║   ██║██║     ███████║██████╔╝███████║")
);
console.log(
  chalk.redBright.bold("██║   ██║   ██║   ██║██║     ██╔══██║██╔══██╗██╔══██║")
);
console.log(
  chalk.redBright.bold("╚██████╔╝   ██║   ██║███████╗██║  ██║██║  ██║██║  ██║")
);
console.log(
  chalk.redBright.bold(" ╚═════╝    ╚═╝   ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝")
);
console.log("");
console.log(chalk.dim("  Modular Modern Engineered Framework"));
console.log(chalk.dim(`  v1.0.0 • ${new Date().getFullYear()}`));
console.log("");
console.log(chalk.dim("─".repeat(60)));
console.log("");

const config: BotConfig = {
  token: process.env.DISCORD_TOKEN || "",
  prefix: process.env.PREFIX,
  guildId: process.env.GUILD_ID,
  debug: process.env.DEBUG === "true",
  ownerId: process.env.OWNER_ID,
};

if (!config.token) {
  console.log(chalk.red.bold("  ✖ Error: DISCORD_TOKEN is required"));
  console.log(chalk.dim("    Please add your token to the .env file"));
  console.log("");
  process.exit(1);
}

const bot = new MiniMCBot(config);

(async () => {
  try {
    await bot.initialize();

    bot.once("clientReady", async () => {
      await bot.commandHandler.registerSlashCommands();
    });
  } catch (error) {
    console.log("");
    console.log(chalk.red.bold("  ✖ Fatal Error"));
    console.log(chalk.red(`    ${error}`));
    console.log("");
    process.exit(1);
  }
})();

process.on("SIGINT", async () => {
  console.log("");
  console.log(chalk.yellow.bold("  ⚠ Shutdown signal received"));
  console.log(chalk.dim("    Cleaning up and exiting..."));
  console.log("");
  await bot.shutdown();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("");
  console.log(chalk.yellow.bold("  ⚠ Shutdown signal received"));
  console.log(chalk.dim("    Cleaning up and exiting..."));
  console.log("");
  await bot.shutdown();
  process.exit(0);
});

process.on("unhandledRejection", (error: any) => {
  console.log("");
  console.log(chalk.red.bold("  ✖ Unhandled Promise Rejection"));
  console.log(chalk.red(`    ${error?.message || error}`));
  console.log("");
});
