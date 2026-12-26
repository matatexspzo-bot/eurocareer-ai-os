"""Eurocareer AI OS — IMPORT CENTER QA: .xlsx clients, .csv suppliers, PDF agents, .csv transactions."""
from playwright.sync_api import sync_playwright
import pathlib

BASE = pathlib.Path("/home/user/eurocareer-ai-os/qa-artifacts/import-tests")
URL = "http://127.0.0.1:8001/"
errors = []
def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    assert cond, name

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 1400, "height": 950})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(1400)

    pg.click('[data-view="import"]'); pg.wait_for_timeout(500)
    check("import view active", pg.locator("#view-import.active").count() == 1)
    check("import title", "Import Center" in pg.locator("#viewTitle").inner_text())
    check("starts empty (0 clients)", pg.locator(".kpi .k-val").first.inner_text().strip() == "0")

    def do_import(entity, fname, expect_in_preview, shot=None):
        pg.click('[data-view="import"]'); pg.wait_for_timeout(350)
        pg.select_option("#importEntity", value=entity)
        pg.set_input_files("#importFile", str(BASE / fname))
        pg.click('#importForm button[type="submit"]')
        pg.wait_for_selector("#importConfirmBtn", timeout=20000)
        pg.wait_for_timeout(400)
        prev = pg.locator("#importPreview").inner_text()
        check(f"{fname}: preview shows expected row", expect_in_preview in prev)
        if shot: pg.screenshot(path=shot)
        pg.click("#importConfirmBtn"); pg.wait_for_timeout(700)
        check(f"{fname}: confirmed", "Imported" in pg.locator("#importPreview").inner_text())
        return prev

    prev = do_import("clients", "clients.xlsx", "Aarav Shah", shot="qa-artifacts/qa-import-center.png")
    check("xlsx bad row skipped (2 valid / 1 skipped)", "2 valid" in prev and "1 skipped" in prev)

    pg.click('[data-view="clients"]'); pg.wait_for_timeout(500)
    grid = pg.locator("#clientGrid").inner_text()
    check("xlsx clients in CRM", "Aarav Shah" in grid and "Meera Nair" in grid and "EC-" in grid)
    check("KPI = 2 clients", pg.locator(".kpi .k-val").first.inner_text().strip() == "2")
    pg.screenshot(path="qa-artifacts/qa-import-clients.png")

    pg.click('[data-view="whatsapp"]'); pg.wait_for_timeout(500)
    check("whatsapp chats auto-created from import phones", "Aarav Shah" in pg.locator("#waList").inner_text())

    do_import("suppliers", "suppliers.csv", "Varsity Overseas Education")
    pg.click('[data-view="suppliers"]'); pg.wait_for_timeout(500)
    check("csv suppliers imported", "Varsity Overseas Education" in pg.locator("#supplierGrid").inner_text())

    prev = do_import("agents", "agents.pdf", "Rajesh Patel")
    check("pdf parsed as table", "PDF: table" in prev)
    pg.click('[data-view="suppliers"]'); pg.wait_for_timeout(500)
    sup = pg.locator("#supplierGrid").inner_text()
    check("pdf agents imported as Agent type", "Rajesh Patel" in sup and "Sara Thomas" in sup and "Agent / Referral Partner" in sup)

    do_import("transactions", "transactions.csv", "Imported opening fees")
    pg.click('[data-view="finance"]'); pg.wait_for_timeout(500)
    check("csv transactions imported", "Imported opening fees" in pg.locator("#finList").inner_text())
    pg.click('[data-view="dashboard"]'); pg.wait_for_timeout(600)
    check("revenue chart uses imported income", "25,000" in pg.locator("#revNote").inner_text())

    # Template download works
    pg.click('[data-view="import"]'); pg.wait_for_timeout(350)
    pg.select_option("#importEntity", value="clients")
    with pg.expect_download() as dl_info:
        pg.click("#importTemplateBtn")
    dl = dl_info.value
    check("template downloads", "template" in dl.suggested_filename)

    # Persistence
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(1400)
    check("imports persist after reload", pg.locator(".kpi .k-val").first.inner_text().strip() == "2")
    b.close()

print("\nCONSOLE ERRORS:", errors if errors else "NONE ✅")
print("IMPORT QA PASSED ✅" if not errors else "IMPORT QA finished WITH ERRORS above")
