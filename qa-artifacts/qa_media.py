"""Eurocareer AI OS — MEDIA STUDIO QA: text summarise, image recognise, poster PNG, marketing video, PDF, video link."""
from playwright.sync_api import sync_playwright
import pathlib

PHOTO = "/home/user/eurocareer-ai-os/qa-artifacts/import-tests/photo.jpg"
PDF = "/home/user/eurocareer-ai-os/qa-artifacts/import-tests/agents.pdf"
URL = "http://127.0.0.1:8001/"
errors = []
def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    assert cond, name

LONG_TEXT = (
    "Poland has opened new employer-batch hiring for warehouse and production workers this winter. "
    "Candidates with two years of experience and a valid passport can apply for the work permit pathway. "
    "The employer provides the work permit and accommodation support for selected candidates. "
    "Processing usually takes eight to twelve weeks including document verification and embassy submission. "
    "Applicants should prepare passport, experience letters, and police clearance before applying. "
    "Eurocareer offers free counselling to check eligibility before any payment is made."
)

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    pg = b.new_page(viewport={"width": 1400, "height": 950})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(1400)

    pg.click('[data-view="media"]'); pg.wait_for_timeout(500)
    check("media view active", pg.locator("#view-media.active").count() == 1)
    check("media title", "Media Studio" in pg.locator("#viewTitle").inner_text())

    # --- TEXT recognise + summarise ---
    pg.select_option("#mediaSourceType", value="text")
    pg.fill("#mediaText", LONG_TEXT)
    pg.fill("#mediaTopic", "Poland Work Permit Update 2026")
    pg.click("#mediaAnalyseBtn"); pg.wait_for_timeout(600)
    summary = pg.input_value("#mediaSummary")
    check("text summary generated", "Poland" in summary and len(summary) > 60)
    check("summary shorter than full text", len(summary) <= len(LONG_TEXT))
    check("keywords shown", "poland" in pg.locator("#mediaKeywords").inner_text().lower())

    # --- Caption + queue ---
    pg.click("#mediaCaptionBtn"); pg.wait_for_timeout(400)
    cap = pg.input_value("#mediaCaption")
    check("caption has topic + WhatsApp + hashtag", "Poland Work Permit" in cap and "+48 729 450 193" in cap and "#" in cap)
    pg.click("#mediaQueueBtn"); pg.wait_for_timeout(500)
    pg.click('[data-view="marketing"]'); pg.wait_for_timeout(500)
    check("caption queued to marketing", "Media Studio" in pg.locator("#postQueue").inner_text())
    pg.screenshot(path="qa-artifacts/qa-media-marketing.png")
    pg.click('[data-view="media"]'); pg.wait_for_timeout(400)

    # --- IMAGE recognise ---
    pg.select_option("#mediaSourceType", value="image")
    pg.set_input_files("#mediaImageFile", PHOTO)
    pg.wait_for_timeout(1200)
    check("image meta recognised 800x600", "800" in pg.locator("#mediaImageMeta").inner_text() and "600" in pg.locator("#mediaImageMeta").inner_text())
    pg.fill("#mediaTopic", "Study in Germany — Winter Intake")
    pg.click("#mediaAnalyseBtn"); pg.wait_for_timeout(500)
    check("image summary generated", "800" in pg.input_value("#mediaSummary"))

    # --- POSTER generation ---
    pg.click("#mediaGenImageBtn"); pg.wait_for_timeout(1500)
    poster_src = pg.locator("#mediaPosterImg").get_attribute("src") or ""
    check("poster PNG generated (1080x1354 data)", poster_src.startswith("data:image/png") and len(poster_src) > 20000)
    dl_href = pg.locator("#mediaPosterDownload").get_attribute("href") or ""
    check("poster download link set", dl_href.startswith("data:image/png"))
    pg.locator("#mediaPosterImg").screenshot(path="qa-artifacts/qa-media-poster.png")
    pg.screenshot(path="qa-artifacts/qa-media-studio.png")

    # --- VIDEO generation (7s recording) ---
    pg.click("#mediaGenVideoBtn")
    pg.wait_for_function("() => { const a=document.querySelector('#mediaVideoDownload'); return a && a.href && a.href.startsWith('blob:'); }", timeout=30000)
    check("marketing video generated (webm blob)", "Download Video" in pg.locator("#mediaVideoDownload").inner_text())
    check("video status ready", "ready" in pg.locator("#mediaVideoStatus").inner_text().lower())
    pg.screenshot(path="qa-artifacts/qa-media-video.png")

    # --- PDF recognise ---
    pg.select_option("#mediaSourceType", value="pdf")
    pg.set_input_files("#mediaPdfFile", PDF)
    pg.wait_for_timeout(1800)
    check("pdf text extracted", "words extracted" in pg.locator("#mediaPdfMeta").inner_text())
    pg.fill("#mediaTopic", "Our Agent Network")
    pg.click("#mediaAnalyseBtn"); pg.wait_for_timeout(500)
    psum = pg.input_value("#mediaSummary")
    check("pdf summary mentions agents", ("Rajesh" in psum or "Agent" in psum or "Raj" in psum))

    # --- VIDEO LINK recognise ---
    pg.select_option("#mediaSourceType", value="video")
    pg.fill("#mediaVideoUrl", "https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    pg.wait_for_timeout(500)
    check("video platform detected", "YouTube" in pg.locator("#mediaVideoDetected").inner_text())
    pg.fill("#mediaTopic", "Europe Work Guide Video")
    pg.click("#mediaAnalyseBtn"); pg.wait_for_timeout(500)
    check("video link summary generated", "YouTube" in pg.input_value("#mediaSummary"))

    # --- Library + persistence ---
    lib = pg.locator("#mediaLibrary").inner_text()
    check("media library has items", "Study in Germany" in lib or "Poland Work Permit" in lib)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(1300)
    pg.click('[data-view="media"]'); pg.wait_for_timeout(500)
    check("library persists after reload", "Study in Germany" in pg.locator("#mediaLibrary").inner_text() or "Poland Work Permit" in pg.locator("#mediaLibrary").inner_text())
    b.close()

print("\nCONSOLE ERRORS:", errors if errors else "NONE ✅")
print("MEDIA STUDIO QA PASSED ✅" if not errors else "MEDIA QA finished WITH ERRORS above")
