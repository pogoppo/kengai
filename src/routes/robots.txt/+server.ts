import type { RequestHandler } from './$types';
import { absoluteUrl } from '#lib/utils/url.js';

export const prerender = true;

const DISALLOW_PATHS = ['/search', '/favorite'];

export const GET: RequestHandler = () => {
	const lines = [
		'User-agent: *',
		'',
		...DISALLOW_PATHS.map((path) => `Disallow: ${path}`),
		'',
		`Sitemap: ${absoluteUrl('/sitemap.xml')}`,
		''
	];

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
};
