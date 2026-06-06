import { MiniMCBot } from "../MiniMCBot";
import { Plugin } from "./Plugin";
import { Logger } from "../utils/Logger";
import * as fs from "fs";
import * as path from "path";

export class PluginManager {
  private bot: MiniMCBot;
  private logger: Logger;
  private plugins: Map<string, Plugin>;
  private folderMap: Map<string, string> = new Map();
  private pluginsDir: string;

  constructor(bot: MiniMCBot) {
    this.bot = bot;
    this.logger = bot.logger;
    this.plugins = new Map();
    this.pluginsDir = path.join(process.cwd(), "src", "plugins");
  }

  public async loadPlugins(): Promise<void> {
    try {
      this.logger.info("Loading plugins...");

      if (!fs.existsSync(this.pluginsDir)) {
        this.logger.warn(`Plugins directory not found: ${this.pluginsDir}`);
        return;
      }

      const pluginFolders = fs.readdirSync(this.pluginsDir).filter((file) => {
        const fullPath = path.join(this.pluginsDir, file);
        return fs.statSync(fullPath).isDirectory();
      });

      for (const folder of pluginFolders) {
        await this.loadPlugin(folder);
      }

      this.logger.success(`Loaded ${this.plugins.size} plugin(s)`);
    } catch (error) {
      this.logger.error("Error loading plugins:", error);
    }
  }

  public async loadPlugin(folderName: string): Promise<boolean> {
    try {
      const pluginDir = path.join(this.pluginsDir, folderName);
      const pluginPath = path.join(pluginDir, "index.ts");

      if (!fs.existsSync(pluginPath)) {
        this.logger.warn(`Plugin file not found: ${pluginPath}`);
        return false;
      }

      const pluginModule = await import(pluginPath);
      const PluginClass = pluginModule.default;

      if (!PluginClass) {
        this.logger.error(`Plugin ${folderName} missing default export`);
        return false;
      }

      const plugin: Plugin = new PluginClass(this.bot);

      if (this.plugins.has(plugin.name)) {
        this.logger.warn(`Plugin ${plugin.name} is already loaded`);
        return false;
      }

      if (plugin.initializeDatabase) {
        await plugin.initializeDatabase();
      }

      await plugin.onLoad();
      
      this.plugins.set(plugin.name, plugin);
      this.folderMap.set(folderName, plugin.name);

      this.logger.plugin(`${plugin.name} v${plugin.version}`);
      
      return true;
    } catch (error) {
      this.logger.error(`Failed to load plugin from ${folderName}`, error);
      return false;
    }
  }

  public async unloadAll(): Promise<void> {
    this.logger.info("Unloading all plugins...");
    
    for (const [name, plugin] of this.plugins) {
      try {
        if (plugin.onUnload) {
          await plugin.onUnload();
          this.logger.info(`Unloaded plugin: ${name}`);
        } else {
          this.logger.info(`Plugin ${name} has no onUnload hook`);
        }
      } catch (error) {
        this.logger.error(`Failed to unload plugin ${name}`, error);
      }
    }
    
    this.plugins.clear();
    this.folderMap.clear();
  }

  public getPlugin(name: string): Plugin | undefined { return this.plugins.get(name); }
  public getAllPlugins(): Plugin[] { return Array.from(this.plugins.values()); }
  public isLoaded(name: string): boolean { return this.plugins.has(name); }
}
