import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";

const origin = "https://www.nodaksolutions.com";
const routes = [
  "/",
  "/work/fargo-apparel",
  "/work/print-my-mitts",
  "/services/web-design",
  "/services/ai-automation",
  "/services/custom-software",
];
const types = ["", "custom", "web", "web", "ai", "custom"];
const qaDir = process.env.CAPTURE_DIR;

async function checkAccessibility(page: Page) {
  const findings = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect
    .soft(
      findings.violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
    )
    .toEqual([]);
}

for (const [i, path] of routes.entries()) {
  test(
    path + " renders without overflow or accessibility errors",
    async ({ page }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (res) => {
        if (res.status() >= 400) errors.push(res.url());
      });
      const result = await page.goto(path);
      expect(result?.status()).toBe(200);
      await expect(page.locator('script[src*="/insights/"]')).toHaveCount(0);
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await expect(page.locator("main h1")).toHaveCount(1);
      const logos = page.locator(".brand img");
      await expect(logos).toHaveCount(2);
      await logos.evaluateAll((images) =>
        Promise.all(
          images.map((image) => (image as HTMLImageElement).decode()),
        ),
      );
      for (const logo of await logos.all()) {
        await expect(logo).toHaveAttribute("src", "/nodak-solutions-logo.svg");
      }
      for (const [rel, href] of [
        ["icon", "/favicon-96x96.png?v=bison-09-2"],
        ["icon", "/favicon.ico?v=bison-09-2"],
        ["icon", "/icon.svg?v=bison-09-2"],
        ["apple-touch-icon", "/apple-touch-icon.png?v=bison-09-2"],
        ["mask-icon", "/safari-pinned-tab.svg?v=bison-09-2"],
        ["manifest", "/manifest.webmanifest"],
      ]) {
        await expect(
          page.locator(`head link[rel="${rel}"][href="${href}"]`),
        ).toHaveCount(1);
        const asset = await page.request.get(href);
        expect(asset.status()).toBe(200);
      }
      const headings = page.locator("main :is(h1, h2, h3):not(.kicker)");
      expect(
        await headings.evaluateAll((nodes) =>
          nodes.every((el) => {
            const style = getComputedStyle(el);
            return (
              style.fontFamily.startsWith("Saira") && style.fontWeight === "550"
            );
          }),
        ),
      ).toBe(true);
      if (!i) {
        await expect(page.locator(".hero p")).toHaveCSS("font-family", /^DM,/);
        const identity = await page
          .locator('script[type="application/ld+json"]')
          .textContent();
        expect(JSON.parse(identity!).logo).toBe(origin + "/bison-512.png");
      }
      expect(
        new URL(
          (await page.locator("link[rel=canonical]").getAttribute("href"))!,
        ).href,
      ).toBe(origin + path);
      await expect(page.locator("meta[name=description]")).toHaveAttribute(
        "content",
        /.{60,}/,
      );
      await expect(page.locator("body")).not.toContainText(
        /Preview only|IONOS|jacket count|Two projects for one|Compare headlines|—/i,
      );
      await expect(page.locator("header .header-button")).toHaveAttribute(
        "href",
        types[i] ? "/?project=" + types[i] + "#contact" : "#contact",
      );
      const sources = await page
        .locator("img")
        .evaluateAll((els) => els.map((el) => el.getAttribute("src")));
      expect(sources.every((src) => src?.startsWith("/"))).toBeTruthy();
      const links = await page
        .locator("a")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
      for (const href of links) {
        if (!href.startsWith("/") && !href.startsWith("#")) continue;
        const u = new URL(href, origin + path);
        expect(routes).toContain(u.pathname);
        if (u.hash && u.pathname === path)
          await expect(page.locator(u.hash)).toHaveCount(1);
      }
      await checkAccessibility(page);
      if (qaDir) {
        mkdirSync(qaDir, { recursive: true });
        await page.evaluate(async () => {
          const imgs = Array.from(document.images).filter(
            (el) => el.offsetWidth > 0,
          );
          for (const img of imgs) {
            img.loading = "eager";
            await img.decode();
          }
        });
        await page.screenshot({
          path: resolve(
            qaDir,
            info.project.name +
              "-" +
              (path.split("/").pop() || "home") +
              ".png",
          ),
          fullPage: true,
          animations: "disabled",
        });
      }
      for (const width of info.project.name === "desktop"
        ? [1440, 1024, 871, 768, 701]
        : [390, 320, 360, 430, 520, 700]) {
        await page.setViewportSize({ width, height: 850 });
        const metrics = await page.evaluate(() => ({
          width: innerWidth,
          content: document.documentElement.scrollWidth,
        }));
        expect
          .soft(metrics.content, "overflow at " + width)
          .toBeLessThanOrEqual(metrics.width);
        if (!i) {
          const lines = await page
            .locator("h1")
            .evaluate((el) =>
              Math.round(
                el.getBoundingClientRect().height /
                  parseFloat(getComputedStyle(el).lineHeight),
              ),
            );
          expect.soft(lines, "headline at " + width).toBe(2);
        }
      }
      expect(errors).toEqual([]);
    },
  );
}

test("the opening fits the screen and case study links align below the descriptions", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const sizes = info.project.name === "desktop"
    ? [[1440, 900], [1280, 720], [1024, 768], [871, 710], [768, 1024], [701, 800]]
    : [[390, 844], [390, 664], [320, 568], [375, 667], [430, 932], [667, 375], [844, 390]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const middle = (sel: string) => box(sel).top + box(sel).height / 2;
      return {
        bottom: box(".hero").bottom,
        actions: box(".hero .actions").bottom,
        spaceAbove: box(".hero .kicker").top - box(".hero").top,
        waveTop: box(".hero .art").top,
        waveBottom: box(".hero .art").bottom,
        workTop: box("#work").top,
        workTitle: box("#work h2").top,
        introOffset: middle(".services .intro") - middle(".services .split"),
        pads: [...document.querySelectorAll("main > .section")].map((el) => {
          const style = getComputedStyle(el);
          return [style.paddingTop, style.paddingBottom];
        }).flat(),
        cards: [...document.querySelectorAll(".caption")].map((el) => {
          const h3 = el.querySelector("h3")!.getBoundingClientRect();
          const link = el.querySelector(".under")!.getBoundingClientRect();
          const desc = el.querySelector("p")!.getBoundingClientRect();
          return {
            top: link.top,
            gap: link.top - desc.bottom,
            aligned: Math.abs(link.left - h3.left) < 1 && Math.abs(link.left - desc.left) < 1,
            fits: link.right <= el.getBoundingClientRect().right + 1,
          };
        }),
      };
    });
    const label = width + "x" + height;
    expect.soft(Math.abs(layout.bottom - height), label).toBeLessThan(1.1);
    expect.soft(layout.actions, label).toBeLessThanOrEqual(height);
    if (width <= 520 && height > width) {
      expect.soft(layout.spaceAbove, label).toBeLessThan(height - layout.actions);
      expect.soft(layout.waveTop, label).toBeGreaterThan(height / 3);
      expect.soft(Math.abs(layout.waveBottom - layout.bottom), label).toBeLessThan(1.1);
      // Allow for the strip visible behind the floating browser toolbar.
      expect.soft(layout.workTitle - height, label).toBeGreaterThanOrEqual(96);
    } else {
      expect.soft(Math.abs(layout.workTop - layout.bottom), label).toBeLessThan(1);
    }
    expect.soft(new Set(layout.pads).size, label).toBe(1);
    if (width >= 871) expect.soft(Math.abs(layout.introOffset), label).toBeLessThan(1);
    expect(layout.cards, label).toHaveLength(2);
    for (const card of layout.cards) {
      expect.soft(card.gap, label).toBeGreaterThanOrEqual(15);
      expect.soft(card.aligned && card.fits, label).toBe(true);
    }
    if (width > 700) {
      expect.soft(Math.abs(layout.cards[0].top - layout.cards[1].top), label).toBeLessThan(1);
    }
  }
});

test("larger text keeps navigation and both hero actions usable", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 390, 430, 521, 667, 844, 871, 932, 1024]) {
    await page.setViewportSize({ width, height: width < 521 ? 844 : 390 });
    for (const percent of [150, 200]) {
      const metrics = await page.evaluate((size) => {
        document.documentElement.style.fontSize = size + "%";
        const root = document.documentElement;
        const actions = Array.from(document.querySelectorAll(".hero .actions a"));
        return {
          pageFits: root.scrollWidth <= root.clientWidth,
          heroFits: document.querySelector(".hero")!.getBoundingClientRect().bottom >=
            document.querySelector(".hero .actions")!.getBoundingClientRect().bottom,
          logoFits: document.querySelector(".bar .brand")!.clientWidth >= 120,
          actionsFit: actions.length === 2 && actions.every((link) => {
            const range = document.createRange();
            range.selectNodeContents(link);
            const label = range.getBoundingClientRect();
            const button = link.getBoundingClientRect();
            return label.left >= button.left && label.right <= button.right &&
              button.left >= 0 && button.right <= root.clientWidth;
          }),
        };
      }, percent);
      expect(metrics, width + "px at " + percent + "%").toEqual({
        pageFits: true, heroFits: true, logoFits: true, actionsFit: true,
      });
    }
  }
});

test("closing a screenshot returns to its trigger after indirect activation", async ({
  page,
}) => {
  await page.goto("/work/fargo-apparel");
  const panel = page.getByRole("button", { name: "Design Proof", exact: true });
  await panel.press("Enter");
  const thumbnail = page.getByRole("button", {
    name: "Enlarge design proof mobile screenshot",
  });
  // Activate without first moving DOM focus from the panel selector.
  await thumbnail.evaluate((button: HTMLButtonElement) => button.click());
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(thumbnail).toBeFocused();
});

test("navigation, keyboard menu and jump links", async ({ page, isMobile }) => {
  await page.goto("/?headline=5&utm_source=review");
  await expect(page.locator("#headlines")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Better Websites. Smarter Software.",
  );
  await expect(page.locator(".direct a")).toHaveAttribute(
    "href",
    "mailto:wyatt@nodaksolutions.com",
  );
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  if (isMobile) {
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    await expect(page.locator("header nav")).toBeVisible();
    await checkAccessibility(page);
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.locator("header nav a").first()).toBeFocused();
  }
  await page.locator("header nav").getByText("About", { exact: true }).click();
  await expect(page.locator("#about")).toBeInViewport();
  await expect(page).toHaveURL(/utm_source=review#about$/);
  if (isMobile) await expect(page.locator("header nav")).toBeHidden();
  for (const id of ["process", "services", "work", "contact"]) {
    await page.locator('footer a[href="#' + id + '"]').click();
    await expect(page.locator("#" + id)).toBeInViewport();
  }
  await page.locator("footer .brand").click();
  await expect(page.locator(".hero h1")).toBeInViewport();
  await page.getByText("View work", { exact: true }).click();
  await expect(page.locator("#work h2")).toBeInViewport({ ratio: 1 });
});

test("portfolio shows the editor first and credits the original catalog", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#about")).toContainText(
    "M.S. in Software and Security Engineering",
  );
  await expect(page.locator("#work .fargo img")).toHaveAttribute(
    "src", /proof-desktop-pc55-editor/,
  );
  for (const path of routes.slice(1, 3)) {
    const card = page.locator(`#work a.project[href="${path}"]`);
    await expect(card.locator(".caption .under")).toHaveText("View case study");
    await expect(card.locator('.caption .under svg[aria-hidden="true"]')).toBeVisible();
  }
  await page.goto("/work/fargo-apparel");
  await expect(page.locator(".tabs [aria-pressed=true]")).toHaveText("Design Proof");
  await expect(page.locator(".prose")).toContainText("33 product families");
  await expect(page.locator(".prose")).toContainText("original artwork unchanged");
  await expect(page.locator('a[href="https://fargoapparel.com/#studio"]')).toHaveCount(1);
  await page.goto("/services/custom-software");
  await expect(page.locator(".example .fargo img")).toHaveAttribute(
    "src", /proof-desktop-pc55-editor/,
  );
  await page.goto("/work/print-my-mitts");
  await expect(page.locator("figure:visible figcaption")).toContainText("as delivered in 2026");
  await expect(page.locator('a[href*="printmymitts.com"]')).toHaveCount(0);
});

test("both project galleries, details and keyboard focus", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /Fargo Apparel.*View case study/ })
    .click();
  for (const id of [1, 2]) {
    await expect(page).toHaveURL(routes[id]);
    for (let n = 0; n < 3; n++) {
      const control = page.locator(".tabs button").nth(n);
      await control.click();
      await expect(control).toHaveAttribute("aria-pressed", "true");
      const active = page.locator("figure:visible");
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute("id", "screen-" + n);
      const images = active.getByRole("button");
      for (const j of [0, 1]) {
        const btn = images.nth(j);
        await btn.press("Enter");
        const viewer = page.getByRole("dialog");
        await expect(viewer).toBeVisible();
        const thumbnail = await btn.locator("img").getAttribute("src");
        const original = new URL(thumbnail!, origin).searchParams.get("url");
        expect(original).toMatch(/^\/assets\//);
        await expect(viewer.locator("img")).toHaveAttribute("src", original!);
        await expect
          .poll(() =>
            viewer
              .locator("img")
              .evaluate((img) => (img as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(0);
        if (!j) await page.keyboard.press("Escape");
        else await viewer.getByRole("button").click();
        await expect(viewer).toBeHidden();
        await expect(btn).toBeFocused();
      }
    }
    if (id === 1)
      await page.getByRole("link", { name: /Next case study/ }).click();
  }
  await page.getByRole("link", { name: "Web Design & Development" }).click();
  await expect(page.locator("h1")).toBeInViewport();
  await page.locator(".crumb a").click();
  await expect(page.locator("#services")).toBeInViewport();
});

test("guides answer questions and preselect the right service", async ({
  page,
}) => {
  for (const i of [3, 4, 5]) {
    await page.goto("/#services");
    await page
      .locator("a.service")
      .nth(i - 3)
      .click();
    await expect(page).toHaveURL(routes[i]);
    await page.locator("summary").first().press("Enter");
    await expect(page.locator("details[open] p")).toBeVisible();
    if (i === 4) {
      await page.getByRole("button", { name: "Schedule Change" }).click();
      await expect(page.locator(".scenario:visible")).toContainText(
        "13th Avenue appointment",
      );
      await page.getByRole("button", { name: "Quote Request" }).click();
      await expect(page.locator(".scenario:visible")).toContainText(
        "West Fargo",
      );
    }
    await page.locator("main .button").first().click();
    await expect(page.locator("#contact")).toBeInViewport();
    await expect(page.locator("select")).toHaveValue(types[i]);
  }
});

test("a failed inquiry keeps the draft and a retry reaches local SMTP", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".hero .button").click();
  await expect(page.locator("#contact")).toBeInViewport();
  const submit = page.getByRole("button", { name: "Send project inquiry" });
  await submit.click();
  await expect(page.locator("input[name=name]")).toBeFocused();
  await page.getByLabel("Your name").fill("Test Prospect");
  await page.getByLabel("Email", { exact: true }).fill("customer@example.test");
  await page.getByLabel("Project goals").fill("   ");
  await submit.click();
  await expect(page.getByLabel("Project goals")).toBeFocused();
  await page.getByLabel("Project goals").fill("Build a project tracker.");
  await page.getByLabel("Project type").selectOption("mix");
  await page.getByLabel("Budget range").fill("Flexible");
  await page.getByLabel("Timeline").fill("This spring");
  await page.route(
    "**/api/inquiry",
    (r) => r.fulfill({ status: 502, json: { error: "Temporary error" } }),
    { times: 1 },
  );
  await submit.click();
  await expect(page.locator("#inquiry").getByRole("alert")).toContainText(
    "Your draft is still here.",
  );
  await expect(
    page.getByRole("alert", { name: /Your draft is still here/ }),
  ).toBeFocused();
  await expect(page.getByLabel("Project goals")).toHaveValue(
    "Build a project tracker.",
  );
  await expect(page.getByLabel("Timeline")).toHaveValue("This spring");
  const delivered = page.waitForResponse((r) =>
    r.url().endsWith("/api/inquiry"),
  );
  await submit.click();
  expect((await delivered).status()).toBe(200);
  const confirmation = page.getByRole("status", { name: "Inquiry sent" });
  await expect(confirmation).toBeFocused();
  await expect(confirmation).toHaveAccessibleDescription(
    "I’ll follow up by email.",
  );
  await page.getByRole("button", { name: "Send another inquiry" }).click();
  await expect(page.getByLabel("Your name")).toHaveValue("");
});

test("bison favicons and phone shortcuts are available at the declared sizes", async ({
  request,
}) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.name).toBe("NoDak Solutions");
  expect(manifest.short_name).toBe("NoDak Solutions");
  expect(manifest.icons).toHaveLength(3);
  expect(manifest.icons).toContainEqual(
    expect.objectContaining({ purpose: "maskable", sizes: "512x512" }),
  );
  for (const { src, sizes } of [
    { src: "/favicon-96x96.png?v=bison-09-2", sizes: "96x96" },
    { src: "/apple-touch-icon.png?v=bison-09-2", sizes: "180x180" },
    ...manifest.icons,
  ]) {
    const response = await request.get(src);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/image\/png/);
    const png = await response.body();
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
  }
  const ico = await (await request.get("/favicon.ico?v=bison-09-2")).body();
  expect(ico.readUInt16LE(4)).toBe(3);
  expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
  for (const src of ["/icon.svg?v=bison-09-2", "/safari-pinned-tab.svg?v=bison-09-2"]) {
    const svg = await request.get(src);
    expect(svg.headers()["content-type"]).toMatch(/image\/svg\+xml/);
    expect(await svg.text()).toContain("NoDak Solutions");
  }
});

test("sitemap, social previews and fallback pages", async ({
  request,
  page,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: " + origin + "/sitemap.xml",
  );
  const images = new Set<string>();
  const titles = new Set<string>();
  for (const path of routes) {
    expect(sitemap).toContain("<loc>" + origin + path + "</loc>");
    await page.goto(path);
    titles.add(await page.title());
    const url = (await page
      .locator('meta[property="og:image"]')
      .getAttribute("content"))!;
    expect(url.startsWith(origin + "/share/")).toBeTruthy();
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      url,
    );
    const response = await request.get(url.slice(origin.length));
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/image\/png/i);
    const bytes = await response.body();
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
      1200, 630,
    ]);
    images.add(url);
  }
  expect(images.size).toBe(6);
  expect(titles.size).toBe(6);
  expect((await request.get("/work/missing")).status()).toBe(404);
  expect((await request.get("/services/missing")).status()).toBe(404);
});
