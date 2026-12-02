/**
 * /docs — documentation map and spec status.
 *
 * Nav sections match docs-site/sidebars.js (2026-12-02 clone).
 * Spec status from spec/v1 + spec/v2 READMEs and docs-site/docs/{spec,v2-usage}.md.
 */
import type { SlashCommand } from './types';
import { WAX_RED } from './idiomark';

const docs: SlashCommand = {
	name: 'docs',
	description: 'Documentation map and spec status',
	response: {
		type: 4,
		data: {
			embeds: [
				{
					title: 'Documentation',
					color: WAX_RED,
					fields: [
						{
							name: 'Getting Started',
							value: 'Intro, why idiomark, getting started, quickstart, installation.',
						},
						{
							name: 'Core Concepts',
							value: 'The .idiomark format, the spec, architecture, FAQ.',
						},
						{
							name: 'Packages',
							value: 'SDK, CLI, inference, MCP server, projectors, v2 usage, examples.',
						},
						{
							name: 'Spec versions',
							value:
								'v1 is stable — the core schema readers depend on. v2 (Big Five, linguistic markers, cognitive patterns) ships experimentally alongside it under meta-versioning: v2 fields are optional, and readers that ignore what they do not know keep working.',
						},
						{
							name: 'Links',
							value:
								'Docs: https://docs.idiomark.org\nRepo: https://github.com/idiomark/idiomark',
						},
					],
				},
			],
		},
	},
};

export default docs;
