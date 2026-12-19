import Link from "next/link";
import type { PublicHomeData } from "@/server/services/public-content";
import { formatDate, safeExternalUrl } from "./sections/shared";
import "./news-page.css";

export function NewsPage({ posts }: { posts: PublicHomeData["posts"] }) {
  return (
    <main className="public-news-page">
      <header className="public-news-heading">
        <p>TEDxAwka / Stories</p>
        <h1>News &amp; Updates</h1>
        <span>Ideas, people, and moments shaping the next TEDxAwka conversation.</span>
      </header>
      {posts.length ? <div className="public-news-grid">
        {posts.map((post) => {
          const image = safeExternalUrl(post.coverImageUrl);
          return <article className="public-news-card" key={post.id}>
            <Link className="public-news-cover" href={`/news/${post.slug}`} aria-label={`Read ${post.title}`} style={image ? { backgroundImage: `linear-gradient(180deg, transparent 48%, rgb(0 0 0 / 42%)), url("${image}")` } : undefined}>
              {!image ? <span>TEDxAwka</span> : null}
            </Link>
            <div className="public-news-card-copy">
              <p className="public-news-meta">{post.category || "News"} <span>·</span> {formatDate(post.publishedAt)}</p>
              <h2><Link href={`/news/${post.slug}`}>{post.title}</Link></h2>
              {post.excerpt ? <p>{post.excerpt}</p> : null}
              <Link className="public-news-read" href={`/news/${post.slug}`}>Read story <span aria-hidden="true">↗</span></Link>
            </div>
          </article>;
        })}
      </div> : <p className="public-news-empty">New stories and event updates will appear here.</p>}
    </main>
  );
}

export function NewsArticle({ post }: { post: PublicHomeData["posts"][number] }) {
  const image = safeExternalUrl(post.coverImageUrl);
  return (
    <main className="public-news-page public-news-article-page">
      <Link className="public-news-back" href="/news">← All stories</Link>
      <article className="public-news-article">
        {image ? <div className="public-news-article-cover" role="img" aria-label="Article cover image" style={{ backgroundImage: `url("${image}")` }} /> : null}
        <header>
          <p className="public-news-meta">{post.category || "News"} <span>·</span> {formatDate(post.publishedAt)}</p>
          <h1>{post.title}</h1>
          {post.excerpt ? <p className="public-news-article-excerpt">{post.excerpt}</p> : null}
        </header>
        <div className="public-news-article-body" dangerouslySetInnerHTML={{ __html: post.bodyHtml }} />
      </article>
    </main>
  );
}
