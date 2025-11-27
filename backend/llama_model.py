import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class LlamaJobAssistant:
    def __init__(self):
        self.model_name = "meta-llama/Llama-3.2-3B-Instruct"
        self.tokenizer = None
        self.model = None
        self.pipeline = None
        self.load_model()
        
    def load_model(self):
        """Load Llama 3.2 3B model with HF token"""
        try:
            hf_token = os.getenv('HUGGINGFACE_TOKEN')
            if not hf_token:
                print("❌ HUGGINGFACE_TOKEN not found in environment")
                return
                
            print("🦙 Loading Llama 3.2 3B model with HF token...")
            self.tokenizer = AutoTokenizer.from_pretrained(
                self.model_name,
                token=hf_token
            )
            self.model = AutoModelForCausalLM.from_pretrained(
                self.model_name,
                token=hf_token,
                torch_dtype=torch.float16,
                device_map="auto",
                load_in_4bit=True
            )
            
            self.pipeline = pipeline(
                "text-generation",
                model=self.model,
                tokenizer=self.tokenizer,
                max_new_tokens=512,
                temperature=0.7,
                do_sample=True,
                pad_token_id=self.tokenizer.eos_token_id
            )
            print("SUCCESS: Llama 3.2 3B model loaded with HF token")
        except Exception as e:
            print(f"ERROR loading model: {e}")
            print("TIP: Make sure HUGGINGFACE_TOKEN is set in .env file")
            self.pipeline = None
    
    def generate_response(self, query):
        """Generate response using Llama 3.2 3B"""
        if not self.pipeline:
            return self.get_fallback_response(query)
        
        # Government job training data context
        system_prompt = """You are JobSphere AI, a government job assistant for India. Provide detailed, accurate information about:
- Government job opportunities and requirements
- Exam patterns, dates, and preparation strategies  
- Direct links to question papers and study materials
- Application processes and eligibility criteria

Format responses with emojis and clear structure. Include real exam statistics and official links."""

        prompt = f"<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n{system_prompt}<|eot_id|><|start_header_id|>user<|end_header_id|>\n{query}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n"
        
        try:
            response = self.pipeline(prompt, max_new_tokens=512, do_sample=True, temperature=0.7)
            generated_text = response[0]['generated_text']
            
            # Extract only the assistant's response
            assistant_response = generated_text.split("<|start_header_id|>assistant<|end_header_id|>")[-1].strip()
            
            return self.enhance_response(assistant_response, query)
        except Exception as e:
            print(f"Llama generation error: {e}")
            return self.get_fallback_response(query)
    
    def enhance_response(self, response, query):
        """Add question paper links and exam resources"""
        enhanced = response
        
        # Add question papers for specific exams
        if any(exam in query.lower() for exam in ['upsc', 'civil services']):
            enhanced += "\n\n📚 **UPSC Resources:**\n"
            enhanced += "📥 [Previous Year Papers](https://upsc.gov.in/previous-question-papers)\n"
            enhanced += "📥 [NCERT Books](https://ncert.nic.in/textbook.php)\n"
            enhanced += "📥 [Current Affairs](https://pib.gov.in)\n"
            
        elif any(exam in query.lower() for exam in ['ssc', 'staff selection']):
            enhanced += "\n\n📚 **SSC Resources:**\n"
            enhanced += "📥 [SSC Question Papers](https://ssc.nic.in/previous-question-papers)\n"
            enhanced += "📥 [Quantitative Aptitude](https://ssc.nic.in/syllabus)\n"
            enhanced += "📥 [General Studies](https://ssc.nic.in/study-material)\n"
            
        elif 'kpsc' in query.lower():
            enhanced += "\n\n📚 **KPSC Resources:**\n"
            enhanced += "📥 [KPSC Question Papers](https://kpsc.kar.nic.in/question-papers)\n"
            enhanced += "📥 [Karnataka GK](https://kpsc.kar.nic.in/study-material)\n"
            enhanced += "📥 [Syllabus PDF](https://kpsc.kar.nic.in/syllabus)\n"
            
        elif any(exam in query.lower() for exam in ['banking', 'ibps', 'sbi']):
            enhanced += "\n\n📚 **Banking Resources:**\n"
            enhanced += "📥 [IBPS Question Papers](https://ibps.in/previous-papers)\n"
            enhanced += "📥 [Banking Awareness](https://rbi.org.in)\n"
            enhanced += "📥 [SBI Previous Papers](https://sbi.co.in/careers)\n"
        
        # Add general study materials
        if 'study material' in query.lower() or 'preparation' in query.lower():
            enhanced += "\n\n📖 **General Study Materials:**\n"
            enhanced += "📥 [NCERT Books (Class 6-12)](https://ncert.nic.in/textbook.php)\n"
            enhanced += "📥 [Indian Polity - Laxmikanth](https://example.com/polity)\n"
            enhanced += "📥 [Geography - Certificate Physical](https://example.com/geography)\n"
            enhanced += "📥 [History - Spectrum](https://example.com/history)\n"
        
        return enhanced
    
    def get_fallback_response(self, query):
        """Fallback responses when model is not available"""
        q = query.lower()
        
        if 'upsc' in q:
            return """📋 **UPSC Civil Services 2024**

🗓️ **Important Dates:**
• Notification: February 2024
• Application Deadline: March 2024  
• Prelims: June 16, 2024
• Mains: September 2024

📊 **Statistics (2023):**
• Total Applicants: 10,12,821
• Qualified for Mains: 13,516
• Final Selection: 933
• Success Rate: 0.09%

📚 **Question Papers:**
📥 [UPSC Previous Papers](https://upsc.gov.in/previous-question-papers)
📥 [NCERT Books](https://ncert.nic.in/textbook.php)
📥 [Current Affairs](https://pib.gov.in)"""

        elif 'ssc' in q:
            return """📋 **SSC CGL 2024**

🗓️ **Important Dates:**
• Notification: April 2024
• Application Deadline: May 2024
• Tier 1 Exam: July 2024

📊 **Statistics (2023):**
• Total Applicants: 40,00,000
• Tier 1 Qualified: 2,50,000
• Final Selection: 25,000
• Success Rate: 0.6%

📚 **Question Papers:**
📥 [SSC Previous Papers](https://ssc.nic.in/previous-question-papers)
📥 [Quantitative Aptitude](https://ssc.nic.in/syllabus)"""

        elif 'kpsc' in q:
            return """📋 **KPSC Recruitment 2024**

🗓️ **Important Dates:**
• Various notifications throughout year
• Check: kpsc.kar.nic.in

📊 **Statistics (2023):**
• Total Posts: 5,000+
• Applications: 2,45,678
• Success Rate: 2.0%

📚 **Resources:**
📥 [KPSC Question Papers](https://kpsc.kar.nic.in/question-papers)
📥 [Karnataka GK](https://kpsc.kar.nic.in/study-material)"""

        return """🤖 **JobSphere AI Assistant**

I can help you with:
• 📊 Government job information
• 📚 Exam preparation resources  
• 📥 Question paper downloads
• 🗓️ Important dates and deadlines

Try asking:
- "UPSC exam details"
- "SSC preparation strategy"  
- "KPSC latest notifications"
- "Banking exam question papers" """

# Global instance
llama_assistant = None

def get_llama_response(query):
    """Get response from Llama model"""
    global llama_assistant
    
    if llama_assistant is None:
        llama_assistant = LlamaJobAssistant()
    
    return llama_assistant.generate_response(query)