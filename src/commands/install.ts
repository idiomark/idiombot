/**
 * /install — getting the CLI and SDK running.
 *
 * Copy sourced from docs-site/docs/{installation,getting-started,quickstart,cli}.md
 * and spec.md sample-size table (2026-12-02 clone).
 */
import type { SlashCommand } from './types';
import { WAX_RED } from './idiomark';

const install: SlashCommand = {
	name: 'install',
	description: 'Install the idiomark CLI and SDK',
	response: {
		type: 4,
		data: {
			embeds: [
				{
					title: 'Install idiomark',
					color: WAX_RED,
					fields: [
						{
							name: 'Prerequisite',
							value: 'Node 20 or above (`node --version`).',
						},
						{
							name: 'CLI',
							value:
								'```\nnpm install -g @idiomark/cli\nidiomark --version\n```\n' +
								'No global install? `npx @idiomark/cli --version` works without one.',
						},
						{
							name: 'SDK',
							value: '```\nnpm install @idiomark/core\n```',
						},
						{
							name: 'First run',
							value:
								'```\nidiomark validate me.idiomark   # check against the schema\n' +
								'idiomark info me.idiomark       # read a profile back\n' +
								'idiomark serve me.idiomark      # local inference server\n```',
						},
						{
							name: 'Extract a profile',
							value:
								'```\nidiomark extract text --input "your writing samples" -o me.idiomark\n```\n' +
								'Data minimums: 500 words minimum, 2,500 words recommended, 10,000+ words optimal. Less data means lower confidence scores.',
						},
					],
				},
			],
		},
	},
};

export default install;
