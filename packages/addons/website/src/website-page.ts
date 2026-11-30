export interface WebsitePage {
  id: string;
  slug: string;
  locale: string;
  title: string;
  content: string;
  published: boolean;
}

export class WebsitePageError extends Error {
  constructor(
    public readonly code: "DUPLICATE_SLUG" | "INVALID_LOCALE",
    message: string,
  ) {
    super(message);
    this.name = "WebsitePageError";
  }
}

export function createWebsitePage(
  pages: WebsitePage[],
  input: {
    id: string;
    slug: string;
    locale: string;
    title: string;
    content: string;
  },
): WebsitePage {
  const existing = pages.find(
    (p) => p.slug === input.slug && p.locale === input.locale,
  );
  if (existing) {
    throw new WebsitePageError(
      "DUPLICATE_SLUG",
      `Page slug '${input.slug}' already exists for locale '${input.locale}'`,
    );
  }
  if (!/^[a-z]{2}(_[A-Z]{2})?$/.test(input.locale)) {
    throw new WebsitePageError(
      "INVALID_LOCALE",
      `Invalid locale format: ${input.locale}`,
    );
  }
  const page = {
    id: input.id,
    slug: input.slug,
    locale: input.locale,
    title: input.title,
    content: input.content,
    published: false,
  };
  pages.push(page);
  return page;
}

export function publishWebsitePage(
  pages: WebsitePage[],
  slug: string,
  locale: string,
): WebsitePage {
  const page = pages.find((p) => p.slug === slug && p.locale === locale);
  if (!page) {
    throw new WebsitePageError(
      "DUPLICATE_SLUG",
      `Page not found: ${slug} (${locale})`,
    );
  }
  return { ...page, published: true };
}
