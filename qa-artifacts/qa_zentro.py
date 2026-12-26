from playwright.sync_api import sync_playwright
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 1400, "height": 950})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto("http://127.0.0.1:8000/", wait_until="networkidle")
    pg.wait_for_timeout(1500)
    assert pg.locator(".zhero").count() == 1, "zentro hero missing"
    assert "Work in Europe" in pg.locator(".zhero").inner_text()
    pg.screenshot(path="qa-artifacts/qa-zentro-home.png")
    pg.click('[data-view="marketing"]'); pg.wait_for_timeout(900)
    n = pg.locator("#igGrid img").count()
    print("IG zentro images in gallery:", n)
    assert n >= 6
    src = pg.locator("#igGrid img").first.get_attribute("src")
    print("first src:", src)
    assert "zentro" in src
    pg.screenshot(path="qa-artifacts/qa-zentro-marketing.png")
    b.close()
print("CONSOLE ERRORS:", errors if errors else "NONE ✅")
print("ZENTRO QA PASSED ✅" if not errors else "ERRORS FOUND")
