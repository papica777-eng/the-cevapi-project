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
                lambda req: failed_reqs.append(f"{req.url} -> {req.failure}"),
            )

            await page.goto(url, wait_until="networkidle")
            await page.wait_for_timeout(600)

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

            dup_photos = await page.evaluate(
                """() => {
                    const counts = {};
                    for (const img of document.querySelectorAll('img')) {
                        const src = img.getAttribute('src') || '';
                        if (!src) continue;
                        counts[src] = (counts[src] || 0) + 1;
                    }
                    return Object.entries(counts).filter(([, c]) => c > 1);
                }"""
            )
            assert not dup_photos, f"Duplicated content photos detected in DOM: {dup_photos}"

            # Assert zero test/debug buttons & zero restaurant grill board exist
            assert await page.locator("button[data-mode-btn]").count() == 0, "OPT 01/02 test switcher must be removed"
            assert await page.locator(".grill-board-wrap").count() == 0, "Restaurant grill menu must be removed"
            assert await page.locator(".n3d-hud").count() == 0, "3D debug HUD buttons must be removed"
            assert await page.locator("header svg[aria-label='thecevapiproject']").count() == 1, "Expected morphing logo SVG in header"

            await page.screenshot(path=str(ART_DIR / "verify_desktop_hero.png"))

            # Verify 3-item full-screen menu overlay opens on '+' click
            await page.click("button[aria-label='Open navigation menu']")
            await page.wait_for_timeout(300)
            nav_titles = await page.locator("#fullScreenMenuDrawer .k-overlay__title").all_text_contents()
            assert nav_titles == ["NOSTALGIA", "THE ĆEVAPI", "WHOLESALE / RETAIL"], (
                f"Unexpected full-screen menu items: {nav_titles}"
            )
            await page.screenshot(path=str(ART_DIR / "verify_menu_overlay.png"))
            await page.click("#fullScreenMenuDrawer button[aria-label='Close navigation menu']")
            await page.wait_for_timeout(250)

            # Scroll to #the-cevapi (The Majors 100svh 3D physics canvas + single highlighted statement)
            await page.locator(".majors-stage").scroll_into_view_if_needed()
            await page.wait_for_timeout(650)
            await page.screenshot(path=str(ART_DIR / "verify_nostalgia_3d.png"))

            # Scroll to #retail Pizzeria Magma shop, verify tee SVG & open Cart Drawer (Wasm active)
            await page.locator("#retail").scroll_into_view_if_needed()
            await page.wait_for_timeout(450)
            tee_print_count = await page.locator("svg[aria-label='thecevapiproject tee print']").count()
            assert tee_print_count == 1, "Expected yellow thecevapiproject SVG print on merch tee card"
            await page.locator(".retail-grid").scroll_into_view_if_needed()
            await page.wait_for_timeout(300)
            await page.screenshot(path=str(ART_DIR / "verify_retail_merch.png"))

            await page.locator(".magma-studio").scroll_into_view_if_needed()
            await page.wait_for_timeout(400)
            await page.screenshot(path=str(ART_DIR / "verify_magma_studio.png"))

            await page.locator(".origigi-banner").scroll_into_view_if_needed()
            await page.wait_for_timeout(400)
            await page.screenshot(path=str(ART_DIR / "verify_origigi_banner.png"))

            await page.click("button:has-text('+ Add to Bag')")
            await page.wait_for_timeout(350)
            wasm_active = await page.locator("aside.retail-drawer[data-wasm-active='true']").count()
            assert wasm_active > 0, "Expected silent Rust/Wasm engine active attribute on aside.retail-drawer"
            total_text = await page.locator("aside.retail-drawer .is-grand").inner_text()
            assert "A$" in total_text, f"Expected AUD total in retail drawer, got: {total_text}"
            await page.screenshot(path=str(ART_DIR / "verify_retail_bag.png"))

            # Close drawer & check mobile viewport (375x812)
            await page.click("button[aria-label='Close bag drawer']")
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
        print("[UI-E2E OK] Zero JS/network errors, zero overflow, zero test buttons/restaurant menu, Wasm & 3D verified.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
