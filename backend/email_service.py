import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
import os
from datetime import datetime, timedelta
import schedule
import time
import threading

class EmailService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.email = os.getenv('EMAIL_USER', 'jobsphere.demo@gmail.com')
        self.password = os.getenv('EMAIL_PASSWORD', 'demo-password')
        self.enabled = os.getenv('EMAIL_ENABLED', 'false').lower() == 'true'
    
    def send_email(self, to_email, subject, body, is_html=False):
        if not self.enabled:
            print(f"Email disabled - would send: {subject} to {to_email}")
            return True
            
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email
            msg['To'] = to_email
            msg['Subject'] = subject
            
            msg.attach(MIMEText(body, 'html' if is_html else 'plain'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email, self.password)
            server.send_message(msg)
            server.quit()
            
            print(f"✅ Email sent: {subject} to {to_email}")
            return True
        except Exception as e:
            print(f"❌ Email sending failed: {e}")
            return False
    
    def send_job_alert(self, user_email, user_name, jobs):
        subject = f"🚨 New Government Jobs Alert - {len(jobs)} Opportunities"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #2563eb;">Hello {user_name}!</h2>
                <p>We found <strong>{len(jobs)}</strong> new government job opportunities that match your preferences:</p>
                
                <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
        """
        
        for job in jobs[:5]:  # Show top 5 jobs
            html_body += f"""
                    <div style="border-bottom: 1px solid #e2e8f0; padding: 15px 0;">
                        <h3 style="color: #1e40af; margin: 0 0 5px 0;">{job.get('title', 'Government Job')}</h3>
                        <p style="margin: 5px 0; color: #64748b;">{job.get('organization', 'Government Department')}</p>
                        <p style="margin: 5px 0;"><strong>Location:</strong> {job.get('state', 'Various')}</p>
                        <p style="margin: 5px 0;"><strong>Qualification:</strong> {job.get('qualification_text', 'As per notification')}</p>
                        <a href="{job.get('apply_link', '#')}" style="color: #2563eb; text-decoration: none;">Apply Now →</a>
                    </div>
            """
        
        html_body += f"""
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5173" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                        View All Jobs on JobSphere
                    </a>
                </div>
                
                <p style="color: #64748b; font-size: 14px;">
                    You're receiving this because you subscribed to job alerts on JobSphere. 
                    <a href="#" style="color: #2563eb;">Unsubscribe</a>
                </p>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body, is_html=True)
    
    def send_deadline_reminder(self, user_email, user_name, jobs):
        subject = "⏰ Application Deadlines Approaching - Don't Miss Out!"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #dc2626;">Urgent: Deadlines Approaching!</h2>
                <p>Hi {user_name},</p>
                <p>The following job applications have deadlines approaching soon:</p>
                
                <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
        """
        
        for job in jobs:
            days_left = (datetime.strptime(job.get('deadline', '2024-12-31'), '%Y-%m-%d') - datetime.now()).days
            html_body += f"""
                    <div style="margin-bottom: 15px;">
                        <h3 style="color: #dc2626; margin: 0 0 5px 0;">{job.get('title', 'Government Job')}</h3>
                        <p style="margin: 5px 0;"><strong>Deadline:</strong> {job.get('deadline', 'TBD')} ({days_left} days left)</p>
                        <a href="{job.get('apply_link', '#')}" style="color: #dc2626; text-decoration: none; font-weight: bold;">Apply Now →</a>
                    </div>
            """
        
        html_body += """
                </div>
                
                <p style="color: #64748b;">Don't let these opportunities slip away. Apply today!</p>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body, is_html=True)
    
    def send_weekly_newsletter(self, user_email, user_name, stats):
        subject = "📊 Your Weekly Job Market Update"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #2563eb;">Weekly Job Market Update</h2>
                <p>Hi {user_name},</p>
                <p>Here's your personalized job market summary for this week:</p>
                
                <div style="display: flex; gap: 20px; margin: 20px 0;">
                    <div style="background: #dbeafe; padding: 15px; border-radius: 8px; text-align: center; flex: 1;">
                        <h3 style="color: #1e40af; margin: 0;">{stats.get('new_jobs', 0)}</h3>
                        <p style="margin: 5px 0; color: #64748b;">New Jobs</p>
                    </div>
                    <div style="background: #dcfce7; padding: 15px; border-radius: 8px; text-align: center; flex: 1;">
                        <h3 style="color: #166534; margin: 0;">{stats.get('matches', 0)}</h3>
                        <p style="margin: 5px 0; color: #64748b;">Your Matches</p>
                    </div>
                    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; text-align: center; flex: 1;">
                        <h3 style="color: #92400e; margin: 0;">{stats.get('deadlines', 0)}</h3>
                        <p style="margin: 5px 0; color: #64748b;">Upcoming Deadlines</p>
                    </div>
                </div>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5173" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                        Explore Jobs on JobSphere
                    </a>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(user_email, subject, html_body, is_html=True)

# Background email scheduler
def start_email_scheduler():
    email_service = EmailService()
    
    def send_daily_alerts():
        try:
            from database import get_all_jobs
            
            # Get new jobs from last 24 hours
            # For demo, just get top 5 latest jobs
            jobs = get_all_jobs(limit=5)
            
            if not jobs:
                print("No new jobs to send alerts for.")
                return

            # In a real app, we would iterate over subscribed users
            # For demo, we'll send to a test email if configured
            test_email = os.getenv('TEST_EMAIL')
            if test_email:
                print(f"Sending daily alert to {test_email}...")
                email_service.send_job_alert(test_email, "Job Seeker", jobs)
            else:
                print("No TEST_EMAIL configured, skipping email dispatch.")
                
        except Exception as e:
            print(f"Error in daily alerts: {e}")
    
    def send_weekly_newsletters():
        print("Sending weekly newsletters...")
    
    schedule.every().day.at("09:00").do(send_daily_alerts)
    schedule.every().monday.at("10:00").do(send_weekly_newsletters)
    
    while True:
        schedule.run_pending()
        time.sleep(60)

# Start scheduler in background thread
def start_background_scheduler():
    scheduler_thread = threading.Thread(target=start_email_scheduler, daemon=True)
    scheduler_thread.start()

if __name__ == "__main__":
    start_email_scheduler()