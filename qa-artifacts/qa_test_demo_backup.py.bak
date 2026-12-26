from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8000/"
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 1400, "height": 900})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(1200)

    def check(name, cond):
        print(("PASS " if cond else "FAIL ") + name)
        assert cond, name

    check("brand visible", "Eurocareer" in pg.locator("#brandName").inner_text())
    check("KPIs rendered", pg.locator(".kpi").count() >= 6)
    check("approvals queue", "Approve" in pg.locator("#approvalsList").inner_text())
    check("exec board", "CEO Aarav" in pg.locator("#boardFeed").inner_text())
    check("tasks on dashboard", pg.locator("#todayList").inner_text().strip() != "")

    # Owner command: pending payments
    pg.fill("#askInput", "Show all clients who have pending payments")
    pg.click("#askBtn"); pg.wait_for_timeout(600)
    check("owner command pending payments", "Outstanding payments" in pg.locator("#askAnswer").inner_text())

    # Morning briefing modal
    pg.click("#briefingBtn"); pg.wait_for_timeout(900)
    check("morning briefing modal", "Briefing" in pg.locator("#modalContent").inner_text())
    pg.click("#modalClose")

    # Views tour
    for v in ["executives", "departments", "tasks", "clients", "suppliers", "whatsapp", "email", "marketing", "finance", "countries", "reports", "controltower", "settings"]:
        pg.click(f'[data-view="{v}"]'); pg.wait_for_timeout(450)
        check(f"view {v} active", pg.locator(f"#view-{v}.active").count() == 1)
    check("8 executives", pg.locator(".exec-card").count() >= 8)
    check("control modules", pg.locator("#controlGrid .exec-card").count() >= 10)
    check("vacancies", "Warehouse" in pg.locator("#vacancyGrid").inner_text())

    # Control Tower run Risk
    pg.click('[data-view="controltower"]'); pg.wait_for_timeout(500)
    pg.click('[data-action="control-run"][data-id="risk"]'); pg.wait_for_timeout(500)
    check("risk module output", "Risk" in pg.locator("#modalContent").inner_text())
    pg.click("#modalClose")

    # Add a client
    pg.click('[data-view="clients"]'); pg.wait_for_timeout(400)
    pg.fill('#clientForm input[name="name"]', "QA Test Client")
    pg.fill('#clientForm input[name="phone"]', "9876543210")
    pg.select_option('#clientCountry', label="Poland")
    pg.click('#clientForm button[type="submit"], #clientForm button:not([type])')
    pg.wait_for_timeout(600)
    check("client added with EC id", "QA Test Client" in pg.locator("#clientGrid").inner_text() and "EC-" in pg.locator("#clientGrid").inner_text())

    # Open profile modal
    pg.locator('[data-action="client-view"]').first.click(); pg.wait_for_timeout(600)
    check("profile modal installments", "Installments" in pg.locator("#modalContent").inner_text())
    check("profile timeline", "Unified Timeline" in pg.locator("#modalContent").inner_text())
    pg.click("#modalClose")

    # WhatsApp send + auto reply
    pg.click('[data-view="whatsapp"]'); pg.wait_for_timeout(400)
    pg.fill("#waText", "Hello, what is my pending fee?")
    pg.click('#waForm button[type="submit"], #waForm button:not([type])')
    pg.wait_for_timeout(1800)
    msgs = pg.locator("#waMessages").inner_text()
    check("whatsapp reply received", "installment" in msgs.lower() or "pending" in msgs.lower() or "UPI" in msgs)

    # Marketing generator
    pg.click('[data-view="marketing"]'); pg.wait_for_timeout(400)
    pg.click("#genPostBtn"); pg.wait_for_timeout(400)
    check("social post generated", len(pg.input_value("#mOutput")) > 100)
    check("ig templates gallery", pg.locator("#igGrid img").count() >= 6)

    # Finance installments + commission
    pg.click('[data-view="finance"]'); pg.wait_for_timeout(400)
    check("installments ledger", "Installment" in pg.locator("#installmentList").inner_text() or "EC-" in pg.locator("#installmentList").inner_text())

    # Settings security toggles exist
    pg.click('[data-view="settings"]'); pg.wait_for_timeout(400)
    check("security toggles", pg.locator("#secPayments").count() == 1)
    check("audit log", pg.locator("#auditList").inner_text().strip() != "")
    check("supabase sync buttons", pg.locator("#sbSyncBtn").count() == 1)

    # Screenshots
    pg.click('[data-view="dashboard"]'); pg.wait_for_timeout(600)
    pg.screenshot(path="qa-home2.png")
    pg.click('[data-view="controltower"]'); pg.wait_for_timeout(600)
    pg.screenshot(path="qa-control.png")
    b.close()

print("\nCONSOLE ERRORS:", errors if errors else "NONE ✅")
print("ALL QA CHECKS PASSED ✅" if not errors else "QA finished WITH ERRORS above")
