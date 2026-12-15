// Blog posts published from GitHub issues (src/content/blog/<slug>.md) on the
// Webflow replica, whose blog pages are ported fragments (src/webflow/pages/).
//
// - blog-posts/[slug].astro renders each post in a ported post page's markup
//   (title, image and rich text swapped for the post's own; the ported page's
//   doctor byline is dropped, since a published post names its own author).
// - The /blog listing shows published posts first, newest first, then the
//   ported ones in their live order.
//
// Every swap must match exactly once; if a ported page is regenerated with
// different markup the build fails here instead of shipping another post's text.
import { getImage } from "astro:assets";
import { getAllPosts, BLOG_BASE } from "./data/blog";
import { getWebflowPage } from "./webflow";

export const TEMPLATE_ROUTE = `${BLOG_BASE}/still-suffering-from-back-pain`;

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Replace exactly one match of `re` (fails the build otherwise). */
function swap(html: string, re: RegExp, to: string | ((m: string, ...g: string[]) => string), what: string): string {
  const n = html.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))?.length ?? 0;
  if (n !== 1) throw new Error(`replica blog: expected 1 ${what}, found ${n}`);
  return html.replace(re, to as string);
}

type Published = { post: any; img?: string };

export async function publishedPosts(): Promise<Published[]> {
  const posts = await getAllPosts();
  return Promise.all(
    posts.map(async (post) => ({
      post,
      img: post.data.postThumbnail
        ? (await getImage({ src: post.data.postThumbnail, width: 1280, format: "jpg" })).src
        : undefined,
    })),
  );
}

/** The /blog listing with published posts ahead of the ported ones. */
export async function withPublishedListing(html: string): Promise<string> {
  const posts = await publishedPosts();
  if (!posts.length) return html;
  const cards = posts
    .map(({ post, img }) => {
      const summary = post.data.postSummary || post.data.metaDescription || "";
      return `<div role="listitem" class="blog-item w-dyn-item">${img ? `<img src="${img}" loading="lazy" alt="" class="blog-thumbnail">` : ""}<h2 class="blog-title">${esc(post.data.name)}</h2><div class="blog-summary">${esc(summary)}</div><a href="${BLOG_BASE}/${post.id}" class="button-color w-button">Learn More</a></div>`;
    })
    .join("");
  return swap(html, /(<div role="list" class="blog-flex w-dyn-items">)/, (_m, a) => a + cards, "listing grid");
}

/** A published post in the ported post page's markup. */
export function blogPostHtml({ post, img }: Published): string {
  const body: string = post.rendered?.html;
  if (!body) throw new Error(`blog/${post.id}: no rendered HTML`);
  let html = getWebflowPage(TEMPLATE_ROUTE).html;
  html = swap(html, /(<h1 class="blog-page-title">)[^<]*(<\/h1>)/, (_m, a, b) => a + esc(post.data.name) + b, "title");
  html = swap(html, /(<\/h1>)<div class="w-dyn-list"><div role="list" class="w-dyn-items">[\s\S]*?<\/div><\/div><\/div><\/div><\/div>/, "$1", "byline");
  html = swap(
    html,
    /<div class="general-section"><div class="w-container"><img [^>]*class="blog-page-image"><\/div><\/div>/,
    img
      ? `<div class="general-section"><div class="w-container"><img loading="lazy" alt="${esc(post.data.thumbnailAlt || "")}" src="${img}" class="blog-page-image"></div></div>`
      : "",
    "post image",
  );
  html = swap(
    html,
    /(<div class="blog-page-rt w-richtext">)[\s\S]*?(<\/div><\/div><\/div><div class="general-section"><div class="w-container"><div class="cta-wrapper)/,
    (_m, a, b) => a + body + b,
    "post body",
  );
  return html;
}
