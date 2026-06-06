import chalk from "chalk";
import * as fs from "fs";
import * as path from "path";

export class Logger {
  private debug: boolean;
  private logFile: string;
  private errorFile: string;

  constructor(debug: boolean = false) {
    this.debug = debug;

    const logsDir = path.join(process.cwd(), "logs");
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    this.logFile = path.join(logsDir, "combined.log");
    this.errorFile = path.join(logsDir, "error.log");
  }

  private getTimestamp(): string {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  }

  private writeToFile(message: string, isError: boolean = false): void {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;

    fs.appendFileSync(this.logFile, logMessage);
    if (isError) {
      fs.appendFileSync(this.errorFile, logMessage);
    }
  }

  public info(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.blue("ℹ");
    console.log(`${timestamp} ${prefix} ${message}`, ...meta);
    this.writeToFile(`INFO: ${message}`);
  }

  public warn(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.yellow("⚠");
    console.log(`${timestamp} ${prefix} ${chalk.yellow(message)}`, ...meta);
    this.writeToFile(`WARN: ${message}`);
  }

  public error(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.red("✖");
    console.log(`${timestamp} ${prefix} ${chalk.red(message)}`, ...meta);

    let errorMessage = message;
    if (meta.length > 0 && meta[0] instanceof Error) {
      errorMessage += `\n${meta[0].stack}`;
    }
    this.writeToFile(`ERROR: ${errorMessage}`, true);
  }

  public success(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.green("✓");
    console.log(`${timestamp} ${prefix} ${chalk.green(message)}`, ...meta);
    this.writeToFile(`SUCCESS: ${message}`);
  }

  public plugin(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.magenta("◆");
    console.log(`${timestamp} ${prefix} ${chalk.magenta(message)}`, ...meta);
    this.writeToFile(`PLUGIN: ${message}`);
  }

  public command(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.cyan("⚡");
    console.log(`${timestamp} ${prefix} ${chalk.cyan(message)}`, ...meta);
    this.writeToFile(`COMMAND: ${message}`);
  }

  public ready(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    const prefix = chalk.greenBright("●");
    console.log(
      `${timestamp} ${prefix} ${chalk.greenBright.bold(message)}`,
      ...meta
    );
    this.writeToFile(`READY: ${message}`);
  }

  public log(message: string, ...meta: any[]): void {
    const timestamp = chalk.dim(this.getTimestamp());
    console.log(`${timestamp} ${chalk.dim("│")} ${message}`, ...meta);
    this.writeToFile(message);
  }

  public header(title: string): void {
    console.log("");
    console.log(chalk.bold.cyan("━".repeat(50)));
    console.log(chalk.bold.cyan(`  ${title}`));
    console.log(chalk.bold.cyan("━".repeat(50)));
    console.log("");
  }

  public divider(): void {
    console.log(chalk.dim("─".repeat(50)));
  }
}
