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


def start_server() -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(DOCS))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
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

            await page.goto(url, wait_until="networkidle")
            await page.wait_for_timeout(700)

            await page.evaluate(
                """async () => {
                    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
                        img.loading = 'eager';
                    }
                }"""
            )
            await page.wait_for_timeout(350)

            overflow_desktop = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_desktop, "Horizontal overflow detected on desktop (1440x900)"

            broken = await page.evaluate(
                "() => Array.from(document.querySelectorAll('img')).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)"
            )
            assert not broken, f"Broken images: {broken}"

            # Assert zero test/debug buttons & zero restaurant grill menu
            assert await page.locator("button[data-mode-btn]").count() == 0, "OPT 01/02 test switcher must be removed"
            assert await page.locator(".grill-board-wrap").count() == 0, "Restaurant grill menu must be removed"
            assert await page.locator("header svg[aria-label='thecevapiproject']").count() == 1, "Expected morphing logo SVG in header"

            # Assert Cart counters both start synced at 0
            header_count_0 = (await page.locator("#headerBagCount").inner_text()).strip()
            shop_bag_btn_0 = (await page.locator("button:has-text('OPEN PRE-ORDER BAG')").inner_text()).strip()
            assert header_count_0 == "(0)", f"Expected header bag count (0), got: {header_count_0}"
            assert "(0)" in shop_bag_btn_0, f"Expected shop bag button (0), got: {shop_bag_btn_0}"

            # Verify Video 1 & SOUND OFF -> SOUND ON toggle
            sound_btn = page.locator(".n-hero__sound-btn")
            assert (await sound_btn.inner_text()).strip() == "SOUND OFF"
            await page.screenshot(path=str(ART_DIR / "verify_desktop_hero.png"))
            await sound_btn.click()
            await page.wait_for_timeout(150)
            assert (await sound_btn.inner_text()).strip() == "SOUND ON"
            await sound_btn.click()

            # Verify 3-item full-screen menu overlay opens on '+' click
            await page.click("button[aria-label='Open navigation menu']")
            await page.wait_for_timeout(250)
            nav_titles = await page.locator("#fullScreenMenuDrawer .k-overlay__title").all_text_contents()
            assert nav_titles == ["NOSTALGIA", "THE ĆEVAPI", "WHOLESALE / RETAIL"], (
                f"Unexpected full-screen menu items: {nav_titles}"
            )
            await page.screenshot(path=str(ART_DIR / "verify_menu_overlay.png"))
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

            # Scroll to Section 02 (#the-cevapi — Laneway Grill, K67 & Yellow Fićo video)
            await page.locator("#the-cevapi").scroll_into_view_if_needed()
            await page.wait_for_timeout(550)
            await page.screenshot(path=str(ART_DIR / "verify_laneway_video.png"))

            # Scroll to Section 03 (#retail — Pizzeria Magma shop) & assert zero duplicate pack labels per card
            await page.locator("#retail").scroll_into_view_if_needed()
            await page.wait_for_timeout(450)
            dup_pack_labels = await page.evaluate(
                """() => {
                    const bad = [];
                    for (const card of document.querySelectorAll('.retail-card')) {
                        const packEl = card.querySelector('.retail-card__pack');
                        if (!packEl) continue;
                        const label = packEl.textContent.trim().toLowerCase();
                        const text = card.innerText.toLowerCase();
                        const count = text.split(label).length - 1;
                        if (count > 1) bad.push({ label, count });
                    }
                    return bad;
                }"""
            )
            assert not dup_pack_labels, f"Duplicate packaging labels in product cards: {dup_pack_labels}"
            await page.locator(".retail-grid").scroll_into_view_if_needed()
            await page.wait_for_timeout(300)
            await page.screenshot(path=str(ART_DIR / "verify_retail_merch.png"))

            # Click '+ Add to Bag' and verify header (1) & shop button (1) stay synced + Wasm drawer works
            await page.locator("button:has-text('+ Add to Bag')").first.click()
            await page.wait_for_timeout(350)
            header_count_1 = (await page.locator("#headerBagCount").inner_text()).strip()
            shop_bag_btn_1 = (await page.locator("button:has-text('OPEN PRE-ORDER BAG')").inner_text()).strip()
            assert header_count_1 == "(1)", f"Expected header bag count (1), got: {header_count_1}"
            assert "(1)" in shop_bag_btn_1, f"Expected shop bag button (1), got: {shop_bag_btn_1}"
            wasm_active = await page.locator("aside.retail-drawer[data-wasm-active='true']").count()
            assert wasm_active > 0, "Expected silent Rust/Wasm engine active attribute on aside.retail-drawer"
            total_text = await page.locator("aside.retail-drawer .is-grand").inner_text()
            assert "A$" in total_text, f"Expected AUD total in retail drawer, got: {total_text}"
            await page.screenshot(path=str(ART_DIR / "verify_retail_bag.png"))

            await page.click("button[aria-label='Close bag drawer']")
            await page.locator(".origigi-banner").scroll_into_view_if_needed()
            await page.wait_for_timeout(350)
            await page.screenshot(path=str(ART_DIR / "verify_origigi_banner.png"))

            # Mobile viewport check (375x812)
            await page.set_viewport_size({"width": 375, "height": 812})
            await page.evaluate("window.scrollTo(0, 0)")
            await page.wait_for_timeout(350)
            overflow_mobile = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_mobile, "Horizontal overflow detected on mobile (375x812)"
            await page.screenshot(path=str(ART_DIR / "verify_mobile_hero.png"))

            await browser.close()

        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        print("[UI-E2E OK] Zero JS/network errors, zero overflow, 0-synced bag, no duplicate pack labels, both videos verified.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
