/**
 * /packages — the six @idiomark packages.
 *
 * Names, versions, and descriptions verified against the npm registry
 * 2026-12-02: all six at 0.1.3, MIT. npm descriptions are canonical.
 */
import type { SlashCommand } from './types';
import { WAX_RED } from './idiomark';

const packages: SlashCommand = {
	name: 'packages',
	description: 'The six @idiomark npm packages',
	response: {
		type: 4,
		data: {
			embeds: [
				{
					title: 'Packages',
					color: WAX_RED,
					description:
						'Six packages on npm, all at 0.1.3, all MIT. Skip 0.1.2 — it shipped dead tarballs; use 0.1.3 or later.',
					fields: [
						{
							name: '@idiomark/core',
							value:
								'Extraction, validation, and inference engine — schema, loader, reader, validator, generator.',
						},
						{
							name: '@idiomark/sdk',
							value: 'Developer-friendly integration library. High-level API for consuming profiles.',
						},
						{
							name: '@idiomark/cli',
							value: 'Extract, validate, and serve personality blueprints from the terminal.',
						},
						{
							name: '@idiomark/inference',
							value: 'Apply personality to AI responses.',
						},
						{
							name: '@idiomark/mcp',
							value:
								'MCP server — Context7 for personality. Context mode (read-only) and Engine mode (generative).',
						},
						{
							name: '@idiomark/projectors',
							value: 'Apply personalities to external systems (MCP, UCP, HTTP, gaming).',
						},
					],
				},
			],
		},
	},
};

export default packages;
