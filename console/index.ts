import { ExpressCli } from '@point-hub/express-cli';

import MakeModule from './commands/make-module/index.command';

export class ConsoleKernel {
  private command: ExpressCli;

  constructor(command: ExpressCli) {
    this.command = command;
  }

  /**
   * Register the commands for the application.
   *
   * @example
   * this.command.register(new ExampleCommand());
   */
  async register() {
    this.command.register(new MakeModule());
  }
}
