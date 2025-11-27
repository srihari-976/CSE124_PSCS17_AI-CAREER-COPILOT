#!/usr/bin/env python3
"""
PGKRAM.com Job Scraper - Final Clean Version
"""

import json
import logging
import time
import re
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.keys import Keys
import os

class PGKRAMScraper:
    def __init__(self):
        self.setup_logging()
        self.setup_driver()
        self.base_url = "https://pgrkam.com"
        self.jobs_data = {"private": [], "government": []}
        
    def setup_logging(self):
        log_filename = f"pgkram_scrape_{datetime.now().strftime('%Y%m%d_%H%M%S')}.log"
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(log_filename),
                logging.StreamHandler()
            ]
        )
        self.logger = logging.getLogger(__name__)
        
    def setup_driver(self):
        chrome_options = Options()
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--disable-blink-features=AutomationControlled")
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self.wait = WebDriverWait(self.driver, 20)
        
    def close_ads(self):
        try:
            self.logger.info("Closing ads (clicking left side)...")
            time.sleep(3)
            # Click on the left side of the screen to close ads as per user instruction
            self.driver.execute_script("document.elementFromPoint(10, 300).click();")
            time.sleep(2)
            # Also try ESC key just in case
            self.driver.find_element(By.TAG_NAME, 'body').send_keys(Keys.ESCAPE)
            time.sleep(1)
            self.logger.info("Ads closed")
        except Exception as e:
            self.logger.warning(f"Could not close ads: {e}")
            
    def search_jobs(self, job_type):
        try:
            self.logger.info(f"Searching {job_type} jobs...")
            
            # Wait for the form to be visible
            job_type_dropdown = self.wait.until(
                EC.presence_of_element_located((By.NAME, "job_type"))
            )
            
            select = Select(job_type_dropdown)
            if job_type.lower() == 'private':
                select.select_by_visible_text('Private') # Try visible text first, usually safer
            elif job_type.lower() == 'government':
                select.select_by_visible_text('Government')
            
            time.sleep(2)
            
            search_button = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Search Jobs')]")
            current_url = self.driver.current_url
            self.logger.info(f"Current URL before search: {current_url}")
            
            self.driver.execute_script("arguments[0].click();", search_button)
            
            # Wait for either URL change or dynamic content to load
            time.sleep(15)  # Increased wait time for results
            
            new_url = self.driver.current_url
            self.logger.info(f"URL after search: {new_url}")
            
            # Wait for results container to appear
            try:
                from selenium.webdriver.support import expected_conditions as EC
                # Wait for any div that might contain job listings
                self.wait.until(EC.presence_of_element_located((By.XPATH, "//div[contains(@class, 'job') or contains(@class, 'vacancy') or contains(@class, 'post')]")))
                self.logger.info("Results container found")
            except Exception as e:
                self.logger.warning(f"No results container found: {e}")
            
            self.logger.info(f"Search completed for {job_type}")
            
        except Exception as e:
            self.logger.error(f"Error searching {job_type}: {e}")
            # Fallback to value if text fails
            try:
                job_type_dropdown = self.driver.find_element(By.NAME, "job_type")
                select = Select(job_type_dropdown)
                if job_type.lower() == 'private':
                    select.select_by_value('1')
                elif job_type.lower() == 'government':
                    select.select_by_value('2')
                
                time.sleep(1)
                self.driver.find_element(By.XPATH, "//button[contains(text(), 'Search Jobs')]").click()
                time.sleep(5)
            except Exception as fallback_e:
                 self.logger.error(f"Fallback search failed: {fallback_e}")

    def parse_job_text(self, raw_text):
        job_data = {
            "Name Of Post": "N/A",
            "Name Of Employer": "N/A", 
            "Place Of Posting": "N/A",
            "Required Qualification": "N/A",
            "Salary(in INR)": "N/A",
            "Vacancies": "N/A",
            "Minimum Age(in years)": "N/A",
            "Experience": "N/A",
            "Gender": "N/A"
        }
        
        try:
            # Regex patterns for all requested fields
            patterns = {
                "Name Of Post": r'Name Of Post:\s*([^\n]+)',
                "Name Of Employer": r'Name Of Employer:\s*([^\n]+)',
                "Place Of Posting": r'Place Of Posting:\s*([^\n]+)',
                "Required Qualification": r'Required Qualification:\s*([^\n]+)',
                "Salary(in INR)": r'Salary\(in INR\):\s*([^\n]+)',
                "Vacancies": r'Vacancies:\s*(\d+)',
                "Minimum Age(in years)": r'Minimum Age\(in years\):\s*(\d+)',
                "Experience": r'Experience:\s*([^\n]+)',
                "Gender": r'Gender:\s*([^\n]+)'
            }
            
            for field, pattern in patterns.items():
                match = re.search(pattern, raw_text, re.IGNORECASE)
                if match:
                    job_data[field] = match.group(1).strip()
            
            # Clean up N/A values if possible or leave them
            
        except Exception as e:
            self.logger.warning(f"Error parsing job: {e}")
            
        return job_data
        
    def extract_job_data(self, job_type):
        jobs = []
        try:
            # Try multiple selectors to find job cards
            selectors = [
                "//div[contains(text(), 'Name Of Post')]/..",
                "//div[contains(@class, 'job-card')]",
                "//div[contains(@class, 'vacancy')]",
                "//div[contains(@class, 'job')]",
                "//div[contains(text(), 'Security Guard')]/..",
                "//a[contains(@href, 'job') or contains(@href, 'vacancy')]/..",
                "//div[@class='card']",
                "//div[contains(@class, 'list') and contains(@class, 'item')]"
            ]
            
            job_elements = []
            for selector in selectors:
                try:
                    elements = self.driver.find_elements(By.XPATH, selector)
                    if elements:
                        self.logger.info(f"Found {len(elements)} elements with selector: {selector}")
                        job_elements = elements
                        break
                except:
                    continue
            
            if not job_elements:
                self.logger.warning(f"No jobs found for {job_type} with any selector")
                # Save page source for debugging 
                with open(f"debug_{job_type}_results.html", "w", encoding="utf-8") as f:
                    f.write(self.driver.page_source)
                self.logger.info(f"Saved page source to debug_{job_type}_results.html")
                return jobs
            
            self.logger.info(f"Found {len(job_elements)} {job_type} job elements")
            
            for element in job_elements:
                try:
                    raw_text = element.text.strip()
                    if raw_text and len(raw_text) > 20:  # Skip empty or too short elements
                        job_data = self.parse_job_text(raw_text)
                        job_data.update({
                            "scraped_at": datetime.now().isoformat(),
                            "job_type": job_type
                        })
                        jobs.append(job_data)
                        
                except Exception as e:
                    continue
                    
        except Exception as e:
            self.logger.error(f"Error extracting {job_type} jobs: {e}")
            
        return jobs
        
    def scrape_all_jobs(self):
        try:
            self.logger.info("Starting PGKRAM scraping...")
            
            # 1. Private Jobs
            self.driver.get(self.base_url)
            time.sleep(5)
            self.close_ads()
            
            self.search_jobs("private")
            private_jobs = self.extract_job_data("private")
            self.jobs_data["private"] = private_jobs
            
            # 2. Government Jobs (Refresh and repeat)
            self.driver.get(self.base_url)
            time.sleep(5)
            self.close_ads()
            
            self.search_jobs("government")
            government_jobs = self.extract_job_data("government")
            self.jobs_data["government"] = government_jobs
            
            self.logger.info(f"Scraping completed: {len(private_jobs)} private, {len(government_jobs)} government")
            
        except Exception as e:
            self.logger.error(f"Scraping error: {e}")
            # Don't raise, just log so scheduler continues
        finally:
            self.driver.quit()
            
    def save_data(self, filename="backend/json/pgkram_jobs_clean.json"):
        try:
            # Save to JSON as backup
            existing_data = {"private": [], "government": []}
            if os.path.exists(filename):
                with open(filename, 'r', encoding='utf-8') as f:
                    existing_data = json.load(f)
            
            # Also save to Database
            try:
                from database import save_job, init_db
                init_db() # Ensure DB exists
                
                db_count = 0
                for job_type in ["private", "government"]:
                    for job in self.jobs_data[job_type]:
                        # Map scraper fields to DB fields
                        db_job = {
                            'title': job.get('Name Of Post'),
                            'organization': job.get('Name Of Employer'),
                            'state': job.get('Place Of Posting'),
                            'qualification_text': job.get('Required Qualification'),
                            'salary': job.get('Salary(in INR)'),
                            'apply_link': self.base_url, # PGKRAM usually requires login on their site
                            'job_type': job_type,
                            'source': 'PGKRAM',
                            'description': f"Experience: {job.get('Experience')} | Age: {job.get('Minimum Age(in years)')} | Vacancies: {job.get('Vacancies')} | Gender: {job.get('Gender')}",
                            'skills': [] # Could extract from description if needed
                        }
                        if save_job(db_job):
                            db_count += 1
                
                self.logger.info(f"Saved {db_count} jobs to database")
            except Exception as db_e:
                self.logger.error(f"Database save failed: {db_e}")

            # Continue with JSON saving (legacy support)
            for job_type in ["private", "government"]:
                existing_jobs = existing_data.get(job_type, [])
                new_jobs = self.jobs_data[job_type]
                
                existing_ids = set()
                for job in existing_jobs:
                    job_id = f"{job.get('Name Of Post', '')}-{job.get('Name Of Employer', '')}"
                    existing_ids.add(job_id)
                
                added_count = 0
                for job in new_jobs:
                    job_id = f"{job.get('Name Of Post', '')}-{job.get('Name Of Employer', '')}"
                    if job_id not in existing_ids:
                        existing_jobs.append(job)
                        added_count += 1
                
                existing_data[job_type] = existing_jobs
                self.logger.info(f"{job_type.title()} jobs: added {added_count}")
            
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(existing_data, f, indent=2, ensure_ascii=False)
                
            self.logger.info(f"Data saved to {filename}")
            
        except Exception as e:
            self.logger.error(f"Error saving data: {e}")

def main():
    scraper = PGKRAMScraper()
    try:
        scraper.scrape_all_jobs()
        scraper.save_data()
        print("Scraping completed successfully!")
    except Exception as e:
        print(f"Scraping failed: {e}")

if __name__ == "__main__":
    main()