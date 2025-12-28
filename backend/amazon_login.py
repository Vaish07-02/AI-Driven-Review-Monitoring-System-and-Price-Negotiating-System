from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=False)
    context = browser.new_context()
    page = context.new_page()

    page.goto("https://www.amazon.in/ap/signin")

    print("\n👉 LOGIN IN THE BROWSER WINDOW")
    print("👉 AFTER YOU ARE FULLY LOGGED IN, COME BACK HERE")
    input("👉 PRESS ENTER HERE TO SAVE LOGIN SESSION: ")

    context.storage_state(path="amazon_cookies.json")
    print("\n✅ Login cookies saved as amazon_cookies.json")

    browser.close()
