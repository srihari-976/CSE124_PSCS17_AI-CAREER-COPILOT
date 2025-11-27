#!/usr/bin/env python3
"""
PGKRAM Scraper Scheduler
Runs scraper periodically and manages data updates
"""

import schedule
import time
import json
import logging
from datetime import datetime
from pgkram_scraper import PGKRAMScraper

class ScraperScheduler:
    def __init__(self):
        self.setup_logging()
        
    def setup_logging(self):
        """Setup logging for scheduler"""
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler('scraper_scheduler.log'),
                logging.StreamHandler()
            ]
        )
        self.logger = logging.getLogger(__name__)
        
    def run_scheduled_scrape(self):
        """Run scraper and log results"""
        try:
            self.logger.info("Starting scheduled scrape...")
            scraper = PGKRAMScraper()
            scraper.scrape_all_jobs()
            scraper.save_data()
            self.logger.info("Scheduled scrape completed successfully")
        except Exception as e:
            self.logger.error(f"Scheduled scrape failed: {e}")
            
    def start_scheduler(self):
        """Start the scheduler"""
        self.logger.info("Starting PGKRAM scraper scheduler...")
        
        # Schedule scraping every 5 minutes as requested
        schedule.every(5).minutes.do(self.run_scheduled_scrape)
        
        # Run once immediately
        self.run_scheduled_scrape()
        
        # Keep running
        while True:
            schedule.run_pending()
            time.sleep(60)  # Check every minute

if __name__ == "__main__":
    scheduler = ScraperScheduler()
    scheduler.start_scheduler()