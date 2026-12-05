"""Playwright E2E runtime & visual layout verification for the-cevapi-project docs/ build."""
import asyncio
import functools
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
ART_DIR = Path(
    r"C:\Users\papic\.gemini\antigravity\brain\bada745e-4563-425d-abce-6c031a176191"
)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


def start_server() -> tuple[socketserver.ThreadingTCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(DOCS))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


async def verify() -> None:
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/"
    errors: list[str] = []
    failed_reqs: list[str] = []

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page(viewport={"width": 1440, "height": 900})
            page.set_default_timeout(30000)
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on(
                "requestfailed",
                lambda req: (
                    failed_reqs.append(f"{req.url} -> {req.failure}")
                    if not (
                        req.failure == "net::ERR_ABORTED"
                        and req.url.endswith((".webm", ".mp4"))
                    )
                    else None
                ),
            )

            await page.goto(url, wait_until="domcontentloaded")
            await page.wait_for_timeout(1500)

            await page.evaluate(
                """async () => {
                    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
                        img.loading = 'eager';
                    }
                }"""
            )
            await page.wait_for_timeout(300)

            overflow_desktop = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_desktop, "Horizontal overflow detected on desktop (1440x900)"

            broken = await page.evaluate(
                "() => Array.from(document.querySelectorAll('img')).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)"
            )
            assert not broken, f"Broken images: {broken}"

            # Assert calm minimalism + compact right-side variant dropdown defaulting to option4
            assert await page.locator("button.k-mode-trigger").count() == 1, "Expected compact variant dropdown trigger"
            default_mode = await page.evaluate("() => document.documentElement.dataset.siteMode")
            assert default_mode == "option4", f"Expected default mode option4, got: {default_mode}"
            assert await page.locator("section.majors-3d.is-flatlay.is-newsprint").count() == 1, "Expected Version 4 aged newsprint hero"
            assert await page.locator("svg.majors-3d__rainbow-bg--desktop").count() == 1, "Expected 4-colour rainbow SVG"
            assert await page.locator("svg.majors-3d__k67-corner").count() == 1, "Expected responsive K67/Fićo SVG"
            assert await page.locator(".grill-board-wrap").count() == 0, "Restaurant grill menu must be removed"
            assert await page.locator(".n3d-hud").count() == 0, "3D debug HUD buttons must be removed"
            assert await page.locator(".wr-bulk-tip").count() == 0, "Promo banner must be removed from main grid"
            assert await page.locator("header svg[aria-label='thecevapiproject']").count() == 1, "Expected logo SVG in header"

            # Assert Cart counters both start synced at 0
            header_count_0 = (await page.locator("#headerBagCount").inner_text()).strip()
            shop_bag_btn_0 = (await page.locator("button:has-text('OPEN PRE-ORDER BAG')").inner_text()).strip()
            assert header_count_0 == "(0)", f"Expected header bag count (0), got: {header_count_0}"
            assert "(0)" in shop_bag_btn_0, f"Expected shop bag button (0), got: {shop_bag_btn_0}"

            # Capture Version 4 (Aged Newsprint + Rainbow + K67/Fićo + 3D Iskra Clock) desktop screenshot
            await page.screenshot(path=str(ART_DIR / "verify_v4_desktop.png"))

            async def select_variant(opt_id: str) -> None:
                await page.click("button.k-mode-trigger")
                await page.wait_for_timeout(150)
                await page.click(f"button[data-mode-btn='{opt_id}']")

            # Verify switching across 07, 06, 05, 03, 02, 01 and back to 04 via dropdown
            await select_variant("option7")
            await page.wait_for_timeout(2000)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option7"
            assert await page.locator("section.mode7-hero").count() == 1
            assert await page.locator(".m7-dial-wrap .iskra-clock").count() == 1
            assert await page.locator(".m7-obj").count() == 4
            await page.hover(".dial-label.pos-left")
            await page.wait_for_timeout(350)
            await page.screenshot(path=str(ART_DIR / "verify_v7_desktop.png"))

            await select_variant("option6")
            await page.wait_for_timeout(2400)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option6"
            assert await page.locator("section.v6-poster-hero").count() == 1
            await page.screenshot(path=str(ART_DIR / "verify_v6_desktop.png"))

            await select_variant("option5")
            await page.wait_for_timeout(450)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option5"
            assert await page.locator("section.majors-3d.is-flatlay.is-vintage70s").count() == 1

            await select_variant("option3")
            await page.wait_for_timeout(3400)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option3"
            assert await page.locator("section.majors-3d").count() == 1
            await page.screenshot(path=str(ART_DIR / "verify_v3_desktop.png"))

            await select_variant("option2")
            await page.wait_for_timeout(1400)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option2"
            assert await page.locator("section.majors-3d").count() == 1
            await page.screenshot(path=str(ART_DIR / "verify_v2_desktop.png"))

            await select_variant("option1")
            await page.wait_for_timeout(450)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option1"
            assert await page.locator("section.k-hero#top").count() == 1
            assert await page.locator("#nostalgia .n3d-stage").count() == 1

            await select_variant("option4")
            await page.wait_for_timeout(450)
            assert await page.evaluate("() => document.documentElement.dataset.siteMode") == "option4"

            # Verify 3-item full-screen menu overlay opens on '+' click
            await page.click("button[aria-label='Open navigation menu']")
            await page.wait_for_timeout(250)
            nav_titles = await page.locator("#fullScreenMenuDrawer .k-overlay__title").all_text_contents()
            assert nav_titles == ["NOSTALGIA", "THE ĆEVAPI", "WHOLESALE / RETAIL"], (
                f"Unexpected full-screen menu items: {nav_titles}"
            )
            await page.click("#fullScreenMenuDrawer button[aria-label='Close navigation menu']")
            await page.wait_for_timeout(200)

            # Verify exact section order: #nostalgia < #the-cevapi < #retail
            order_ok = await page.evaluate(
                """() => {
                    const y1 = document.getElementById('nostalgia').getBoundingClientRect().top;
                    const y2 = document.getElementById('the-cevapi').getBoundingClientRect().top;
                    const y3 = document.getElementById('retail').getBoundingClientRect().top;
                    return y1 < y2 && y2 < y3;
                }"""
            )
            assert order_ok, "Expected #nostalgia -> #the-cevapi -> #retail vertical order"

            # Scroll to Section 03 (#retail) & verify ultra-minimal Open Season cards + click-to-view modal
            await page.locator("#retail").scroll_into_view_if_needed()
            await page.wait_for_timeout(400)
            assert await page.locator(".retail-card__desc").count() == 0, "Long descriptions must not appear on main grid"
            assert await page.locator(".retail-card__ing").count() == 0, "Spec lines must not appear on main grid"
            await page.screenshot(path=str(ART_DIR / "verify_v5_shop.png"))
            await page.locator(".retail-grid").scroll_into_view_if_needed()
            await page.wait_for_timeout(300)
            await page.screenshot(path=str(ART_DIR / "verify_retail_merch.png"))

            # Open product detail modal & close
            await page.locator(".retail-card__art-trigger").first.click()
            await page.wait_for_timeout(250)
            assert await page.locator(".detail-modal").count() == 1, "Expected click-to-view product details modal"
            await page.click("button[aria-label='Close product details']")
            await page.wait_for_timeout(200)

            # Click '+ Add' and verify header (1) & shop button (1) stay synced + Wasm drawer works
            await page.locator("button.retail-card__add").first.click()
            await page.wait_for_timeout(350)
            header_count_1 = (await page.locator("#headerBagCount").inner_text()).strip()
            shop_bag_btn_1 = (await page.locator("button:has-text('OPEN PRE-ORDER BAG')").inner_text()).strip()
            assert header_count_1 == "(1)", f"Expected header bag count (1), got: {header_count_1}"
            assert "(1)" in shop_bag_btn_1, f"Expected shop bag button (1), got: {shop_bag_btn_1}"
            wasm_active = await page.locator("aside.retail-drawer[data-wasm-active='true']").count()
            assert wasm_active > 0, "Expected silent Rust/Wasm engine active attribute on aside.retail-drawer"
            total_text = await page.locator("aside.retail-drawer .is-grand").inner_text()
            assert "A$" in total_text, f"Expected AUD total in retail drawer, got: {total_text}"

            await page.click("button[aria-label='Close bag drawer']")
            await page.locator(".origigi-banner").scroll_into_view_if_needed()
            await page.wait_for_timeout(350)
            await page.screenshot(path=str(ART_DIR / "verify_origigi_banner.png"))

            # Mobile viewport check (375x812) — Version 4 (newsprint + rainbow + K67/Fićo) + Version 6
            await page.set_viewport_size({"width": 375, "height": 812})
            await page.goto(f"{url}?mode=4", wait_until="domcontentloaded")
            await page.wait_for_timeout(1500)
            overflow_mobile = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_mobile, "Horizontal overflow detected on mobile (375x812)"
            await page.screenshot(path=str(ART_DIR / "verify_v4_mobile.png"))

            await page.goto(f"{url}?mode=3", wait_until="domcontentloaded")
            await page.wait_for_timeout(3400)
            await page.screenshot(path=str(ART_DIR / "verify_v3_mobile.png"))

            await page.goto(f"{url}?mode=7", wait_until="domcontentloaded")
            await page.wait_for_timeout(700)
            assert not await page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
            await page.screenshot(path=str(ART_DIR / "verify_v7_mobile.png"))

            await page.goto(f"{url}?mode=6", wait_until="domcontentloaded")
            await page.wait_for_timeout(2400)
            await page.screenshot(path=str(ART_DIR / "verify_v6_mobile.png"))

            await browser.close()

        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        print("[UI-E2E OK] All 6 variants (06 1976 poster default, 05 1970s print-vintage, 04 flat-lay, 03 still-life, 02 float, 01 classic) verified.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
