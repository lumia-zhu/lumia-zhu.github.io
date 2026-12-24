# Zihao ZHU — Personal Academic Homepage

Static academic website hosted at <https://lumia-zhu.github.io/>. The existing HTML/CSS design is retained; Markdown articles are rendered during publication.

## Local preview

Use a Git checkout with Node.js 22 or newer and Python 3 installed.

```sh
npm ci
npm run build
npm run check
npm run preview
```

Open <http://127.0.0.1:8765/>. `_site/` is generated output and is not committed. The checker verifies local pages, images, paper links, headings, and fonts.

## Publish a blog article

1. Add the article to `blog/posts/my-post.md` using Markdown.
2. Add its metadata to `blog/posts.json`:

   ```json
   {
     "slug": "my-post",
     "title": "文章标题",
     "date": "2026-10-31",
     "summary": "文章摘要",
     "tags": ["Research"],
     "lang": "zh-CN"
   }
   ```

   Use `zh-CN` for Chinese articles and `en` for English articles. The build sorts articles by date. Markdown headings are normalized below the page's single `h1`; use `#`/`##` or `##`/`###` consistently within an article.
3. Keep article images in `blog/images/`. Existing `blog/images/...` Markdown links remain supported; the build rewrites them for each article's new URL.
4. Push to `master`. GitHub Actions builds, checks, and publishes the site.

Each article has a complete static page at `/blog/my-post/`. Reading it needs no Markdown renderer or content requests in the browser. Code highlighting is also generated at build time. Existing `blog-post.html#my-post` bookmarks redirect to the matching article; without JavaScript that address offers article links.

## Update a paper

Each project folder has an entry in `papers.json`. The build replaces `<!-- PAPER_METADATA -->` in the project page head with the browser title, author list, and static Highwire citation tags.

- Use `pageTitle` for the browser tab and `citation.title` for the complete paper title. List each author separately in publication order. Use the cited version's date (`YYYY` or `YYYY/MM/DD`).
- Keep the citation fields consistent with the visible reference and `citation.bib`. For a preprint, use the arXiv year and identifier. When the proceedings record is available, update the date, venue, pages and DOI together. For journals using article numbers, follow the publisher's page field.
- Keep the source PDF in `papers/` and use its existing URL for the visible paper links. The build copies it unchanged to `_site/projects/<slug>/paper.pdf` and derives the absolute citation URLs from the project's canonical link. No second source PDF is needed.
- Run `npm run build` and `npm run check` to verify the generated titles, citation fields, author order and both copies of each PDF.

## Edit the site

- `index.html`: profile, selected publications, and the current full experience.
- `publications.html`: publications grouped by year, with linked paper titles.
- `blog.html`: blog listing template; `<!-- BLOG_POSTS -->` is filled by the build.
- `projects/chi2026-metacognition/`: standalone CHI 2026 project page, scoped styles, citation, and contributor assets. Project folders are copied to `_site/projects/` during the build.
- `_templates/post.html`: shared article layout.
- `inc/footer.html` and `css/footer.css` define the shared footer. Include `<div data-include="inc/footer.html"></div>` in new pages, including project pages.
- `css/base.css`, `css/main.css`, `css/home.css`: base, shared, and homepage styles.
- `css/fonts.css`: locally hosted WOFF2 fonts with `font-display: swap`.
- `js/site.js`: navigation, section highlighting, back-to-top, and image previews.
- `scripts/build.mjs`: Markdown, paper metadata, PDF copies and shared-footer generation into `_site/`.
- `scripts/check.mjs`: generated-site validation.

`experience.html` redirects to `index.html#experience`, so old links stay useful without maintaining a second version of the CV.

## Deployment

All pages show the same “Last updated” month. The build reads the latest Git commit affecting HTML, blog content, images, papers, project assets or citations. It uses the Asia/Shanghai time zone and the build year for copyright. Rebuilding the same content leaves the update month unchanged. Use a full Git history for publication.

The `.github/workflows/pages.yml` workflow builds pull requests for validation and deploys successful `master` builds through GitHub Pages. The repository's Pages source is **GitHub Actions**.

[www.zihaozhu.com](https://www.zihaozhu.com/) deploys from the same `master` branch through Vercel. Keep the build and checks in `vercel.json` aligned with the Pages workflow. Both hosts must publish `_site/`. After a release, check **both** the GitHub Actions run and the Vercel deployment for the same commit.

Browser dependencies are limited to the small native site script; Markdown parsing and syntax highlighting run only during the build. The design is based on Kards by Styleshout. Font and icon assets retain their existing notices and licenses.
# Website analytics

Content pages send cookieless measurements to the existing GA4 stream with analytics and advertising storage denied. No prompt is displayed. Previously saved declines, Global Privacy Control, and Do Not Track disable measurement entirely.

Use `paper_resource_click` for paper rankings, grouped by `paper_id` and `resource_type`. Native `click` and `file_download` are separate diagnostics. Add `data-resource` to each new paper resource link and keep the main PDF first inside its card or project. The PDF filename supplies a consistent paper ID across pages. Mark personal contact links with `data-contact="email"` or `data-contact="cv"` and `data-entry` for the position.

For links to another project page, use `data-resource="project"`. The build assigns the destination paper ID from `papers.json`. The `entry_point` field distinguishes News (`news`), selected publications (`home`), the full list (`publications`) and project pages (`project`). A project link click and a page view measure separate actions.

Report CV and contact clicks using the event counts for `cv_click` and `contact_email_click`. Use click and page-view volumes where available. User counts, cross-page sessions and session-based rates are unreliable with this setup. Standard GA4 reports can omit cookieless traffic when behavioral modeling is unavailable. Use campaign tags on external shares, for example `?utm_source=chi&utm_medium=qr&utm_campaign=poster`.

