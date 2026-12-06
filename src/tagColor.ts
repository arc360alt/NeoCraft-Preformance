// Tag pill colours are picked by tag name so every article with the same tag
// looks the same. These are softened shades so the pill's dark text stays
// readable. Any other tag falls back to the article's own tagColor.
const TAG_COLORS: Record<string, string> = {
	update: "#8ab4f8",
	"major update": "#f28b82",
};

export function tagColor(tag: string, fallback: string): string {
	return TAG_COLORS[tag.trim().toLowerCase()] ?? fallback;
}
