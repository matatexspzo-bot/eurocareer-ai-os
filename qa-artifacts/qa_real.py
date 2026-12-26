"""Eurocareer AI OS — REAL (zero-seed) QA. Fresh browser = empty OS, then real entries must work + persist."""
from playwright.sync_api import sync_playwright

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
    pg.wait_for_timeout(1500)

    body = pg.locator("body").inner_text()
    check("brand visible", "Eurocareer" in pg.locator("#brandName").inner_text())
    check("zero active clients KPI", pg.locator(".kpi .k-val").first.inner_text().strip() == "0")
    check("no demo client names on dashboard", all(n not in body for n in ["Rahul Desai", "Priya Patel", "Kabir Rana", "Kavya Mehta"]))
    check("revenue note: no income yet", "No income recorded yet" in pg.locator("#revNote").inner_text())
    check("approvals empty state", "No pending approvals" in pg.locator("#approvalsList").inner_text())
    check("today empty state", "All caught up" in pg.locator("#todayList").inner_text())
    check("supabase url = EUROCAREER HUB OS", "pqhtqggnokmgejkvlhmb" in str(pg.evaluate("()=>{try{return S.settings.sbUrl}catch(e){return ''}}")))
    pg.screenshot(path="qa-artifacts/qa-real-fresh.png")

    # All views open clean on empty data
    for v in ["executives", "departments", "tasks", "clients", "suppliers", "whatsapp", "email", "marketing", "finance", "countries", "reports", "controltower", "settings"]:
        pg.click(f'[data-view="{v}"]'); pg.wait_for_timeout(350)
        check(f"view {v} active (empty)", pg.locator(f"#view-{v}.active").count() == 1)
    check("clients empty state", "Add your first client" in pg.locator("#clientGrid").inner_text())
    check("vacancies empty state", "No vacancies" in pg.locator("#vacancyGrid").inner_text())

    # Add a REAL client
    pg.click('[data-view="clients"]'); pg.wait_for_timeout(400)
    pg.fill('#clientForm input[name="name"]', "Real Test Client")
    pg.fill('#clientForm input[name="phone"]', "9876543210")
    pg.select_option('#clientCountry', label="Poland")
    if pg.locator('#clientForm input[name="fee"]').count() == 1:
        pg.fill('#clientForm input[name="fee"]', "50000")
    pg.click('#clientForm button[type="submit"], #clientForm button:not([type])')
    pg.wait_for_timeout(700)
    check("real client added with EC id", "Real Test Client" in pg.locator("#clientGrid").inner_text() and "EC-" in pg.locator("#clientGrid").inner_text())
    check("KPI now 1 client", pg.locator(".kpi .k-val").first.inner_text().strip() == "1")

    # Profile modal
    pg.locator('[data-action="client-view"]').first.click(); pg.wait_for_timeout(600)
    check("profile installments", "Installment" in pg.locator("#modalContent").inner_text())
    check("profile timeline", "Unified Timeline" in pg.locator("#modalContent").inner_text())
    pg.click("#modalClose")

    # WhatsApp: chat auto-created for the new client
    pg.click('[data-view="whatsapp"]'); pg.wait_for_timeout(500)
    check("whatsapp chat auto-created", "Real Test Client" in pg.locator("#waList").inner_text())
    pg.fill("#waText", "Hello, what is my pending fee?")
    pg.click('#waForm button[type="submit"], #waForm button:not([type])')
    pg.wait_for_timeout(1800)
    msgs = pg.locator("#waMessages").inner_text().lower()
    check("whatsapp reply received", ("pending" in msgs or "installment" in msgs or "upi" in msgs))

    # Add a REAL task
    pg.click('[data-view="tasks"]'); pg.wait_for_timeout(400)
    pg.fill('#taskForm input[name="title"]', "Call Real Test Client")
    pg.click('#taskForm button[type="submit"], #taskForm button:not([type])')
    pg.wait_for_timeout(600)
    check("real task on board", "Call Real Test Client" in pg.locator("#kanban").inner_text())

    # Add a REAL income transaction
    pg.click('[data-view="finance"]'); pg.wait_for_timeout(400)
    pg.fill('#finForm input[name="title"]', "Real Test Income")
    pg.fill('#finForm input[name="amount"]', "10000")
    tsel = pg.locator('#finForm select[name="type"]')
    if tsel.count() == 1:
        try: tsel.select_option(label="Income")
        except Exception: pass
    pg.click('#finForm button[type="submit"], #finForm button:not([type])')
    pg.wait_for_timeout(700)
    check("real transaction recorded", "Real Test Income" in pg.locator("#finList").inner_text())

    # Forecast module (real numbers now)
    pg.click('[data-view="controltower"]'); pg.wait_for_timeout(500)
    pg.click('[data-action="control-run"][data-id="forecast"]'); pg.wait_for_timeout(500)
    check("forecast output", "Forecast" in pg.locator("#modalContent").inner_text())
    pg.click("#modalClose")

    # Persistence: reload keeps real data, zero demo returns
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(1500)
    check("data persists after reload", pg.locator(".kpi .k-val").first.inner_text().strip() == "1")
    check("revenue note now real total", "No income recorded yet" not in pg.locator("#revNote").inner_text())
    check("demo still absent after reload", "Rahul Desai" not in pg.locator("body").inner_text())
    pg.screenshot(path="qa-artifacts/qa-real-home.png")
    b.close()

print("\nCONSOLE ERRORS:", errors if errors else "NONE ✅")
print("REAL-OS QA PASSED ✅" if not errors else "QA finished WITH ERRORS above")
