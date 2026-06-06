import { MiniMCBot } from "../MiniMCBot";

/**
 * Base Plugin class that all plugins should extend
 */
export abstract class Plugin {
  protected bot: MiniMCBot;
  public abstract name: string;
  public abstract version: string;
  public abstract description: string;
  public enabled: boolean = true;

  constructor(bot: MiniMCBot) {
    this.bot = bot;
  }

  /**
   * Optional: Initialize database tables for this plugin
   */
  public async initializeDatabase?(): Promise<void>;

  /**
   * Called when the plugin is loaded
   */
  public abstract onLoad(): Promise<void>;

  /**
   * Optional: Called when the plugin is enabled
   */
  public onEnable?(): Promise<void>;

  /**
   * Optional: Called when the plugin is disabled
   */
  public onDisable?(): Promise<void>;

  /**
   * Optional: Called when the plugin is being unloaded
   * Use this to clean up event listeners, intervals, etc.
   */
  public onUnload?(): Promise<void>;
}
