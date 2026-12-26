// Stored content may never have passed an editor's validation, so rendering is the last check on a URL
// A second leading slash, or a backslash browsers read as one, makes the value protocol-relative
const safeHrefPattern = /^(?:https?:|mailto:|tel:|\/(?![/\\])|#)/i;
// Browsers drop tabs and newlines anywhere in a URL before parsing it
const strippedCharacters = /[\t\n\r]/g;

function normalizeHref(value: string) {
	return value.replaceAll(strippedCharacters, '').trim();
}

export function isSafeHref(value: string): boolean {
	return safeHrefPattern.test(normalizeHref(value));
}

export function toSafeHref(value = ''): string {
	const href = normalizeHref(value);

	return safeHrefPattern.test(href) ? href : '#';
}
