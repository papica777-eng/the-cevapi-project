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
            # Let the Iskra clock descend down its cords (2.6s) while cannon-es objects float in antigravity
            await page.wait_for_timeout(3000)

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

            # Assert zero restaurant grill menu & zero 3D debug buttons
            assert await page.locator(".grill-board-wrap").count() == 0, "Restaurant grill menu must be removed"
            assert await page.locator(".n3d-hud").count() == 0, "3D debug HUD buttons must be removed"
            assert await page.locator("header svg[aria-label='thecevapiproject']").count() == 1, "Expected logo SVG in header"

            # Assert Cart counters both start synced at 0
            header_count_0 = (await page.locator("#headerBagCount").inner_text()).strip()
            shop_bag_btn_0 = (await page.locator("button:has-text('OPEN PRE-ORDER BAG')").inner_text()).strip()
            assert header_count_0 == "(0)", f"Expected header bag count (0), got: {header_count_0}"
            assert "(0)" in shop_bag_btn_0, f"Expected shop bag button (0), got: {shop_bag_btn_0}"

            # Assert default Variant 02 Three.js + cannon-es 3D studio renders cleanly & responds to cursor/drag
            assert await page.locator("section.majors-3d").count() == 1, "Expected majors-3d studio section in Variant 02"
            await page.mouse.move(640, 620)
            await page.mouse.down()
            await page.mouse.move(860, 380, steps=8)
            await page.mouse.up()
            await page.wait_for_timeout(400)
            await page.screenshot(path=str(ART_DIR / "verify_desktop_hero.png"))

            # Switch to Variant 01 (Classic Burgundy + Falling Kinetic Video + 24 Falling 3D ORIGIGI Tetra Paks)
            await page.click("button[data-mode-btn='option1']")
            await page.wait_for_timeout(550)
            mode1 = await page.evaluate("document.documentElement.dataset.siteMode")
            assert mode1 == "option1", f"Expected option1 mode, got: {mode1}"
            assert await page.locator("section.k-hero#top").count() == 1, "Expected original Classic Burgundy Hero in Variant 01"
            assert await page.locator("#nostalgia .n3d-stage").count() == 1, "Expected 3D falling ORIGIGI Tetra Pak stage in Variant 01"
            assert await page.locator("#nostalgia .yugo-slab").count() == 6, "Expected 6 vintage Yugo slabs in Variant 01"
            await page.screenshot(path=str(ART_DIR / "verify_opt1_hero.png"))
            await page.locator("#nostalgia .n3d-stage").scroll_into_view_if_needed()
            await page.wait_for_timeout(600)
            await page.screenshot(path=str(ART_DIR / "verify_opt1_nostalgia.png"))

            # Switch back to Variant 02 (3D Studio) and scroll to top
            await page.evaluate("window.scrollTo(0, 0)")
            await page.click("button[data-mode-btn='option2']")
            await page.wait_for_timeout(700)
            mode2 = await page.evaluate("document.documentElement.dataset.siteMode")
            assert mode2 == "option2", f"Expected option2 mode, got: {mode2}"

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

            await page.click("button[aria-label='Close bag drawer']")
            await page.locator(".origigi-banner").scroll_into_view_if_needed()
            await page.wait_for_timeout(350)
            await page.screenshot(path=str(ART_DIR / "verify_origigi_banner.png"))

            # Mobile viewport check (375x812) in both Variant 02 & Variant 01
            await page.set_viewport_size({"width": 375, "height": 812})
            await page.evaluate("window.scrollTo(0, 0)")
            await page.wait_for_timeout(700)
            overflow_mobile = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_mobile, "Horizontal overflow detected on mobile Variant 02 (375x812)"
            await page.screenshot(path=str(ART_DIR / "verify_mobile_hero.png"))

            await page.click("button[data-mode-btn='option1']")
            await page.wait_for_timeout(350)
            overflow_mobile_1 = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_mobile_1, "Horizontal overflow detected on mobile Variant 01 (375x812)"

            await browser.close()

        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        print("[UI-E2E OK] Three.js + cannon-es 3D studio, Variant 01/02 switcher, Laneway video, 0-synced bag & mobile verified.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
