import sys
from playwright.sync_api import sync_playwright

def run():
    print("Launching Playwright...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()

        print("Navigating to Storefront http://localhost:3000...")
        page.goto("http://localhost:3000", timeout=10000)

        print("Waiting for page title...")
        page.wait_for_selector("text=The Perfect Mattress", timeout=5000)

        print("Capturing storefront screenshot...")
        screenshot_path = "/home/jules/verification/storefront.png"
        page.screenshot(path=screenshot_path)
        print(f"Screenshot successfully saved to: {screenshot_path}")

        browser.close()

if __name__ == "__main__":
    run()
