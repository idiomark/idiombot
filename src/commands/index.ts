/** Registry of .idiombot's slash commands, keyed by command name. */
import type { SlashCommand } from './types';
import idiomark from './idiomark';
import install from './install';
import packages from './packages';
import docs from './docs';
import faq from './faq';

const ALL: SlashCommand[] = [idiomark, install, packages, docs, faq];

export const COMMANDS: Record<string, SlashCommand> = Object.fromEntries(
	ALL.map((c) => [c.name, c]),
);

export const COMMAND_NAMES = ALL.map((c) => c.name);

export type { SlashCommand };
