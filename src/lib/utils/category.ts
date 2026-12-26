import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import {
	faRibbon,
	faCampground,
	faMotorcycle,
	faTent,
	faGear
} from '@fortawesome/free-solid-svg-icons';
import { unsafeMessages } from '#lib/i18n/messages.js';

const CATEGORY_ICONS: Record<string, IconDefinition> = {
	_mock: faGear,
	tarp: faCampground,
	tent: faTent,
	'rope-work': faRibbon,
	'moto-trouble': faMotorcycle
};

export function categoryIcon(slug: string): IconDefinition {
	return CATEGORY_ICONS[slug] || null;
}

export function categoryLabel(slug: string): string {
	return unsafeMessages(`category.${slug}.label`);
}
