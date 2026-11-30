import { describe, expect, it } from "bun:test";

import {
  createWebsitePage,
  publishWebsitePage,
  type WebsitePage,
  WebsitePageError,
} from "../src/website-page";

describe("website-page", () => {
  it("stores slug and locale on the website page", () => {
    const pages: WebsitePage[] = [];
    const page = createWebsitePage(pages, {
      id: "p1",
      slug: "about-us",
      locale: "en_US",
      title: "About Us",
      content: "Welcome to our company",
    });

    expect(page.slug).toBe("about-us");
    expect(page.locale).toBe("en_US");
    expect(page.published).toBe(false);
  });

  it("rejects duplicate slug for same locale", () => {
    const pages: WebsitePage[] = [];
    createWebsitePage(pages, {
      id: "p1",
      slug: "contact",
      locale: "en_US",
      title: "Contact",
      content: "Get in touch",
    });

    expect(() =>
      createWebsitePage(pages, {
        id: "p2",
        slug: "contact",
        locale: "en_US",
        title: "Contact 2",
        content: "More contact info",
      }),
    ).toThrow(WebsitePageError);
  });

  it("allows same slug for different locale", () => {
    const pages: WebsitePage[] = [];
    const p1 = createWebsitePage(pages, {
      id: "p1",
      slug: "home",
      locale: "en_US",
      title: "Home",
      content: "Welcome",
    });
    const p2 = createWebsitePage(pages, {
      id: "p2",
      slug: "home",
      locale: "id_ID",
      title: "Beranda",
      content: "Selamat datang",
    });

    expect(p1.locale).toBe("en_US");
    expect(p2.locale).toBe("id_ID");
  });

  it("rejects invalid locale format", () => {
    const pages: WebsitePage[] = [];
    expect(() =>
      createWebsitePage(pages, {
        id: "p1",
        slug: "test",
        locale: "invalid",
        title: "Test",
        content: "Test",
      }),
    ).toThrow(WebsitePageError);
  });

  it("publishes a page by slug and locale", () => {
    const pages: WebsitePage[] = [];
    createWebsitePage(pages, {
      id: "p1",
      slug: "services",
      locale: "en_US",
      title: "Services",
      content: "Our services",
    });

    const published = publishWebsitePage(pages, "services", "en_US");
    expect(published.published).toBe(true);
    expect(published.slug).toBe("services");
  });
});
