#!/usr/bin/env node

import { ExpressCli } from '@point-hub/express-cli';

import { ConsoleKernel } from './console';
import { version } from './package.json';

// Initiate CLI
const cli = new ExpressCli('bun cli.ts', version);
// Register Papi Commands
await new ConsoleKernel(cli).register();
// Build CLI
cli.run(process.argv);
