/**
 * /idiomark — what the format is.
 *
 * Copy sourced from github.com/idiomark/idiomark README and
 * docs-site/docs/{intro,why-idiomark}.md (2026-12-02 clone).
 */
import type { SlashCommand } from './types';

export const WAX_RED = 0xb8402a; // single accent — no other color anywhere

const idiomark: SlashCommand = {
	name: 'idiomark',
	description: 'What the .idiomark personality format is',
	response: {
		type: 4,
		data: {
			embeds: [
				{
					title: '.idiomark — the personality format for AI',
					color: WAX_RED,
					description:
						'A `.idiomark` file is a portable JSON profile of how one person speaks and thinks, so AI systems can sound like that person instead of generic. Models generate beige. Prompting a persona every time does not scale and does not travel — a profile is extracted once and read by any system that takes a system prompt.',
					fields: [
						{
							name: 'Core concepts',
							value:
								'**voice** — tone, formality, humor, sarcasm, directness\n' +
								'**patterns** — sentence length, punctuation, emoji usage\n' +
								'**domains** — expertise areas with confidence\n' +
								'**values** — beliefs with sentiment\n' +
								'**knowledge** — frequent terms and topics\n' +
								'Schema: JSON Schema Draft-07.',
						},
						{
							name: 'Three steps',
							value:
								'**describe** — extract a profile from writing samples you provide\n' +
								'**validate** — check it against the schema\n' +
								'**apply** — hand it to any model that accepts a system prompt',
						},
						{
							name: 'Links',
							value: 'Repo: https://github.com/idiomark/idiomark\nDocs: https://docs.idiomark.org',
						},
					],
				},
			],
		},
	},
};

export default idiomark;
