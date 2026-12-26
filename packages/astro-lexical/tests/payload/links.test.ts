import { describe, expect, it } from 'vitest';

import type { InternalLinkTarget } from '#payload/links.ts';

import { resolvePayloadLinkHref } from '#payload/links.ts';

function createConfig() {
	const seen: Array<{ context: unknown; target: InternalLinkTarget }> = [];
	const config = {
		context: { locale: 'zh' },
		internalDocToHref: (target: InternalLinkTarget, context: unknown) => {
			seen.push({ context, target });
			return `/${target.relationTo}/${String(target.id)}/`;
		},
		siteHref: (href: string) => `site:${href}`,
	};

	return { config, seen };
}

describe('resolvePayloadLinkHref', () => {
	it('hands an internal link the normalized target and the render context', async () => {
		const { config, seen } = createConfig();
		const doc = { id: 7, slug: 'a-post' };
		const fields = { doc: { relationTo: 'posts', value: doc }, linkType: 'internal' as const };

		expect(await resolvePayloadLinkHref(fields, config)).toBe('/posts/7/');
		expect(seen).toEqual([
			{ context: { locale: 'zh' }, target: { doc, id: 7, relationTo: 'posts' } },
		]);
	});

	it.each([12, 'abc'])('hands over the bare id %j of an unpopulated target', async (id) => {
		const { config, seen } = createConfig();
		const fields = { doc: { relationTo: 'posts', value: id }, linkType: 'internal' as const };

		expect(await resolvePayloadLinkHref(fields, config)).toBe(`/posts/${String(id)}/`);
		expect(seen).toEqual([{ context: { locale: 'zh' }, target: { id, relationTo: 'posts' } }]);
	});

	it.each([undefined, null])(
		'renders an internal link whose target is %j as an inert anchor without asking the resolver',
		async (doc) => {
			const { config, seen } = createConfig();

			expect(await resolvePayloadLinkHref({ doc, linkType: 'internal' }, config)).toBe('#');
			expect(seen).toEqual([]);
		},
	);

	it('passes a custom url through the scheme check before siteHref', async () => {
		const { config } = createConfig();

		expect(await resolvePayloadLinkHref({ linkType: 'custom', url: 'javascript:x' }, config)).toBe(
			'site:#',
		);
		expect(await resolvePayloadLinkHref({ url: '/about' }, config)).toBe('site:/about');
	});
});
