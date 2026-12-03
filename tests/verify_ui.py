#!/usr/bin/env python3
"""E2E browser & visual layout verification for The Cevapi Project static build."""
from __future__ import annotations

import asyncio
import functools
import http.server
import socketserver
import threading
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
ART_DIR = Path(r"C:\Users\papic\.gemini\antigravity\brain\8646c4bb-224f-48da-98c4-c67f30ef2f06")


class _BaseMountHandler(http.server.SimpleHTTPRequestHandler):
    """Serve dist/ mounted at /the-cevapi-project/ to mirror GitHub Pages base path."""

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/the-cevapi-project"):
            clean = clean[len("/the-cevapi-project") :] or "/"
        if clean == "/":
            clean = "/index.html"
        return str((DIST_DIR / clean.lstrip("/")).resolve())

    def log_message(self, format, *args):
        pass


async def verify() -> None:
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), _BaseMountHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    url = f"http://127.0.0.1:{port}/the-cevapi-project/"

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
            await page.wait_for_timeout(500)

            # Assert all 4 images loaded properly
            broken = await page.evaluate(
                "() => Array.from(document.querySelectorAll('img')).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)"
            )
            assert not broken, f"Broken images: {broken}"

            await page.screenshot(path=str(ART_DIR / "cevapi_desktop_hero.png"))

            # Click Origigi "Customise & Add +", confirm add, open drawer
            await page.click("text=Customise & Add +")
            await page.wait_for_timeout(200)
            await page.click("button:has-text('Add to Pickup')")
            await page.wait_for_timeout(200)
            await page.click("button:has-text('Review Pickup Order')")
            await page.wait_for_timeout(300)

            wasm_active = await page.locator("text=Rust Wasm Engine").count()
            assert wasm_active > 0, "Expected Rust Wasm Engine badge inside cart drawer"
            await page.screenshot(path=str(ART_DIR / "cevapi_desktop_cart.png"))

            # Close drawer & check mobile viewport
            await page.click("button[aria-label='Close drawer']")
            await page.set_viewport_size({"width": 390, "height": 844})
            await page.evaluate("window.scrollTo(0, 0)")
            await page.wait_for_timeout(250)
            await page.screenshot(path=str(ART_DIR / "cevapi_mobile_hero.png"))

            await browser.close()

        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed requests: {failed_reqs}"
        print("[UI-E2E OK] Zero JS/network errors, Wasm loaded, 3 screenshots saved.")
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    asyncio.run(verify())
