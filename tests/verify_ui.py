#!/usr/bin/env python3
"""E2E browser & visual layout verification for The Cevapi Project static build."""
from __future__ import annotations

import asyncio
import http.server
import socketserver
import threading
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "docs"
ART_DIR = Path(r"C:\Users\papic\.gemini\antigravity\brain\bada745e-4563-425d-abce-6c031a176191")


class _BaseMountHandler(http.server.SimpleHTTPRequestHandler):
    """Serve docs/ mounted at / to mirror custom domain cevapi.digitalworldau.com."""

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean == "/":
            clean = "/index.html"
        return str((DIST_DIR / clean.lstrip("/")).resolve())

    def log_message(self, format, *args):
        pass


async def verify() -> None:
    ART_DIR.mkdir(parents=True, exist_ok=True)
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), _BaseMountHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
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

            # Assert Jugoplastika-style thecevapiproject SVG wordmark in header and hero
            header_logo_count = await page.locator("header svg[aria-label='thecevapiproject']").count()
            assert header_logo_count == 1, "Expected one-word thecevapiproject SVG logo in header"
            await page.screenshot(path=str(ART_DIR / "verify_desktop_hero.png"))

            # Verify 3-item full-screen menu overlay opens, has exact 3 links, and closes
            await page.click("button[aria-label='Open navigation menu']")
            await page.wait_for_timeout(300)
            nav_titles = await page.locator("#fullScreenMenuDrawer .k-overlay__title").all_text_contents()
            assert nav_titles == ["NOSTALGIA", "THE ĆEVAPI", "WHOLESALE / RETAIL"], (
                f"Unexpected full-screen menu items: {nav_titles}"
            )
            await page.screenshot(path=str(ART_DIR / "verify_menu_overlay.png"))
            await page.click("#fullScreenMenuDrawer button[aria-label='Close navigation menu']")
            await page.wait_for_timeout(250)

            # Scroll to #nostalgia 3D stage (falling ORIGIGI Tetra Pak pyramids) + slabs
            await page.locator(".n3d-stage").scroll_into_view_if_needed()
            await page.wait_for_timeout(650)
            await page.screenshot(path=str(ART_DIR / "verify_nostalgia_3d.png"))

            await page.locator(".nostalgia-wall").scroll_into_view_if_needed()
            await page.wait_for_timeout(450)
            await page.screenshot(path=str(ART_DIR / "verify_nostalgia_wall.png"))

            # Scroll to Origigi burgundy/marigold 2026 banner
            await page.locator(".origigi-banner").scroll_into_view_if_needed()
            await page.wait_for_timeout(450)
            await page.screenshot(path=str(ART_DIR / "verify_origigi_banner.png"))

            # Scroll to #retail, verify black tee with yellow wordmark & capture full merch grid
            await page.locator("#retail").scroll_into_view_if_needed()
            await page.wait_for_timeout(500)
            tee_print_count = await page.locator("svg[aria-label='thecevapiproject tee print']").count()
            assert tee_print_count == 1, "Expected yellow thecevapiproject SVG print on merch tee card"
            await page.locator(".retail-grid").scroll_into_view_if_needed()
            await page.wait_for_timeout(300)
            await page.screenshot(path=str(ART_DIR / "verify_retail_merch.png"))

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

            # Toggle Option 2 · Studio on mobile and verify zero horizontal overflow
            await page.click("button[data-mode-btn='option2']")
            await page.wait_for_timeout(450)
            mode_attr = await page.evaluate("document.documentElement.dataset.siteMode")
            assert mode_attr == "option2", f"Expected option2 site mode, got: {mode_attr}"
            overflow_opt2_mobile = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_opt2_mobile, "Horizontal overflow detected in Option 2 mobile (375x812)"
            await page.screenshot(path=str(ART_DIR / "verify_opt2_mobile_hero.png"))

            # Switch back to desktop (1440x900) in Option 2 & verify Hero + TheMajors 3D + Yugo Pinterest Grid
            await page.set_viewport_size({"width": 1440, "height": 900})
            await page.evaluate("window.scrollTo(0, 0)")
            await page.wait_for_timeout(500)
            overflow_opt2_desktop = await page.evaluate(
                "() => document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow_opt2_desktop, "Horizontal overflow detected in Option 2 desktop (1440x900)"
            await page.screenshot(path=str(ART_DIR / "verify_opt2_hero.png"))

            # Verify Option 2 fullscreen + 3-link menu overlay
            await page.click("button[aria-label='Open navigation menu']")
            await page.wait_for_timeout(300)
            nav_opt2 = await page.locator("#fullScreenMenuDrawer .k-overlay__title").all_text_contents()
            assert nav_opt2 == ["NOSTALGIA", "THE ĆEVAPI", "WHOLESALE / RETAIL"], (
                f"Unexpected Option 2 menu items: {nav_opt2}"
            )
            await page.screenshot(path=str(ART_DIR / "verify_opt2_menu.png"))
            await page.click("#fullScreenMenuDrawer button[aria-label='Close navigation menu']")
            await page.wait_for_timeout(250)

            await page.locator(".n3d-stage").scroll_into_view_if_needed()
            await page.wait_for_timeout(700)
            await page.screenshot(path=str(ART_DIR / "verify_opt2_nostalgia.png"))

            # Verify restaurant grill menu is stripped in Option 2 ("Fuck the menu") & Magma slideshow is visible
            grill_visible = await page.locator(".grill-board-wrap").is_visible()
            assert not grill_visible, "Grill menu board should be stripped in Option 2"
            await page.locator(".magma-studio").scroll_into_view_if_needed()
            await page.wait_for_timeout(450)
            await page.screenshot(path=str(ART_DIR / "verify_opt2_magma.png"))

            await page.locator(".studio-poster-grid").scroll_into_view_if_needed()
            await page.wait_for_timeout(550)
            studio_cards = await page.locator(".studio-poster-grid .studio-card").count()
            assert studio_cards == 6, f"Expected 6 studio poster cards in Option 2, got: {studio_cards}"
            broken_opt2 = await page.evaluate(
                "() => Array.from(document.querySelectorAll('.studio-poster-grid img')).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)"
            )
            assert not broken_opt2, f"Broken studio images in Option 2: {broken_opt2}"
            await page.screenshot(path=str(ART_DIR / "verify_opt2_grid.png"))

            await browser.close()

        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        print("[UI-E2E OK] Zero JS/network errors, zero overflow in Option 1 & Option 2, Wasm & 3D verified, screenshots saved.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
