import time
import os
from playwright.sync_api import sync_playwright

ARTIFACT_DIR = r"C:\Users\DELL\.gemini\antigravity-ide\brain\842a3dca-88c8-4754-a5b2-5979ca6e8c2c"

def run_tests():
    print("Starting Playwright E2E Verification...")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        
        # -------------------------------------------------------------
        # STEP 1: Add a new category in admin & verify in storefront header
        # -------------------------------------------------------------
        print("\n--- STEP 1: Add new category 'Ergonomic Air' ---")
        admin_page = context.new_page()
        admin_page.goto("http://localhost:3001/categories", wait_until="networkidle")
        time.sleep(1)

        # Fill category form
        admin_page.fill("input[placeholder='e.g. Memory Foam']", "Ergonomic Air")
        admin_page.fill("textarea[placeholder='Brief summary of category specifications.']", "Advanced posture supporting air mattress.")
        admin_page.click("button:has-text('Create Category')")
        
        # Wait for success notification or row
        admin_page.wait_for_selector("text=Category created successfully!", timeout=5000)
        print("Category 'Ergonomic Air' created in Admin.")

        # Check storefront header
        store_page = context.new_page()
        store_page.goto("http://localhost:3000", wait_until="networkidle")
        time.sleep(1)

        # Verify 'Ergonomic Air' in header nav
        header_nav = store_page.locator("header nav")
        header_nav.wait_for_selector("text=Ergonomic Air", timeout=5000)
        print("CONFIRMED: 'Ergonomic Air' appears in storefront header nav!")

        img1_path = os.path.join(ARTIFACT_DIR, "check1_new_category_header.png")
        store_page.screenshot(path=img1_path)
        print(f"Saved Screenshot 1 to: {img1_path}")

        # -------------------------------------------------------------
        # STEP 2: Add a new product in 'Ergonomic Air' category
        # -------------------------------------------------------------
        print("\n--- STEP 2: Add new product 'Emma AirFlow Ortho' ---")
        admin_page.goto("http://localhost:3001/products", wait_until="networkidle")
        time.sleep(1)

        admin_page.fill("input[placeholder='Emma Luxury Hybrid Mattress']", "Emma AirFlow Ortho")
        admin_page.select_option("select", label="Ergonomic Air")
        admin_page.fill("input[placeholder='14999']", "24999")
        admin_page.fill("textarea[placeholder='Detailed explanation of mattress layers and sleep benefits.']", "Ultra responsive ergonomic air mattress.")

        admin_page.click("button:has-text('Create Product')")
        admin_page.wait_for_selector("text=Product created successfully!", timeout=5000)
        print("Product 'Emma AirFlow Ortho' created in Admin.")

        # Check storefront category page & product detail page
        store_page.goto("http://localhost:3000/category/ergonomic-air", wait_until="networkidle")
        time.sleep(1)
        store_page.wait_for_selector("text=Emma AirFlow Ortho", timeout=5000)
        print("CONFIRMED: 'Emma AirFlow Ortho' appears on category page!")

        # Click into product page
        store_page.click("text=Customize")
        time.sleep(1)
        store_page.wait_for_selector("h1:has-text('Emma AirFlow Ortho')", timeout=5000)
        print("CONFIRMED: Product detail page loads for 'Emma AirFlow Ortho'!")

        img2_path = os.path.join(ARTIFACT_DIR, "check2_new_product_page.png")
        store_page.screenshot(path=img2_path)
        print(f"Saved Screenshot 2 to: {img2_path}")

        # -------------------------------------------------------------
        # STEP 3: Edit product price to 19999
        # -------------------------------------------------------------
        print("\n--- STEP 3: Edit product price to 19,999 ---")
        admin_page.goto("http://localhost:3001/products", wait_until="networkidle")
        time.sleep(1)

        # Click Edit button for 'Emma AirFlow Ortho'
        row = admin_page.locator("tr:has-text('Emma AirFlow Ortho')")
        row.locator("button[title='Edit Product']").click()
        time.sleep(1)

        # Update price to 19999
        admin_page.fill("input[placeholder='14999']", "19999")
        admin_page.click("button:has-text('Update Product')")
        admin_page.wait_for_selector("text=Product updated successfully!", timeout=5000)
        print("Price updated to 19,999 in Admin.")

        # Reload storefront product detail page
        store_page.reload(wait_until="networkidle")
        time.sleep(1)
        store_page.wait_for_selector("text=₹19,999", timeout=5000)
        print("CONFIRMED: Storefront product page reflects updated price ₹19,999!")

        img3_path = os.path.join(ARTIFACT_DIR, "check3_updated_price.png")
        store_page.screenshot(path=img3_path)
        print(f"Saved Screenshot 3 to: {img3_path}")

        # -------------------------------------------------------------
        # STEP 4: Delete category 'Ergonomic Air'
        # -------------------------------------------------------------
        print("\n--- STEP 4: Delete category 'Ergonomic Air' ---")
        admin_page.goto("http://localhost:3001/categories", wait_until="networkidle")
        time.sleep(1)

        # Accept dialog on deletion
        admin_page.on("dialog", lambda dialog: dialog.accept())
        cat_row = admin_page.locator("tr:has-text('Ergonomic Air')")
        cat_row.locator("button[title='Delete Category']").click()
        admin_page.wait_for_selector("text=Category deleted successfully.", timeout=5000)
        print("Category 'Ergonomic Air' deleted in Admin.")

        # Reload storefront home page
        store_page.goto("http://localhost:3000", wait_until="networkidle")
        time.sleep(1)
        
        # Verify 'Ergonomic Air' is gone from header nav
        count = store_page.locator("header nav:has-text('Ergonomic Air')").count()
        assert count == 0, "'Ergonomic Air' should no longer exist in header nav"
        print("CONFIRMED: 'Ergonomic Air' disappears from storefront header nav!")

        img4_path = os.path.join(ARTIFACT_DIR, "check4_deleted_category.png")
        store_page.screenshot(path=img4_path)
        print(f"Saved Screenshot 4 to: {img4_path}")

        browser.close()
        print("\nAll 4 end-to-end verification checks PASSED successfully!")

if __name__ == "__main__":
    run_tests()
