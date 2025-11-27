from backend.pgkram_scraper import PGKRAMScraper
import logging
from selenium.webdriver.common.by import By

# Configure logging to see output
logging.basicConfig(level=logging.INFO)

scraper = PGKRAMScraper()
print("Starting debug scrape...")
try:
    scraper.driver.get(scraper.base_url)
    scraper.driver.save_screenshot("debug_1_home.png")
    
    scraper.close_ads()
    scraper.driver.save_screenshot("debug_2_after_ads.png")
    
    print("Body text after ad close:")
    body_text = scraper.driver.find_element(By.TAG_NAME, "body").text
    with open("body_text.txt", "w", encoding="utf-8") as f:
        f.write(body_text)
    print("Saved body text to body_text.txt")
    
    # Test Private Search
    print("Testing Private Search...")
    scraper.search_jobs("private")
    scraper.driver.save_screenshot("debug_3_after_search.png")
    
    print("Body text after search:")
    body_text_after = scraper.driver.find_element(By.TAG_NAME, "body").text
    with open("body_text_after.txt", "w", encoding="utf-8") as f:
        f.write(body_text_after)
    print("Saved post-search body text to body_text_after.txt")
    
    jobs = scraper.extract_job_data("private")
    print(f"Found {len(jobs)} private jobs")
    if jobs:
        print("Sample:", jobs[0])
    else:
        print("No jobs found. Saving page source to debug_page.html")
        with open("debug_page.html", "w", encoding="utf-8") as f:
            f.write(scraper.driver.page_source)
        
except Exception as e:
    print(f"Error: {e}")
finally:
    scraper.driver.quit()
