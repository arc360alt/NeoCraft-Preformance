import Btn from "./Btn";
import type { NewsArticle } from "../types";

export default function SiteBanner({
	active,
	article,
	onOpenArticle,
}: {
	active: boolean;
	article: NewsArticle | null;
	onOpenArticle: (articleId: string) => void;
}) {
	if (!active || !article) return null;

	return (
		<Btn className="site-banner" onClick={() => onOpenArticle(article.id)}>
			<span className="site-banner-text">{article.title}</span>
			<span className="site-banner-arrow">&gt;&gt;</span>
		</Btn>
	);
}
