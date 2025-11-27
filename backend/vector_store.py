"""
Vector Store Manager using ChromaDB
Handles vector storage, retrieval, and semantic search
"""

import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)


class VectorStore:
    """Manages ChromaDB collections for RAG"""
    
    def __init__(self, persist_directory: str = "./chroma_db"):
        """Initialize ChromaDB client and embedding model"""
        try:
            # Initialize ChromaDB client
            self.client = chromadb.Client(Settings(
                persist_directory=persist_directory,
                anonymized_telemetry=False
            ))
            
            # Load embedding model (all-MiniLM-L6-v2 is fast and good quality)
            self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
            
            # Initialize collections
            self.jobs_collection = self._get_or_create_collection("jobs")
            self.faqs_collection = self._get_or_create_collection("faqs")
            self.materials_collection = self._get_or_create_collection("materials")
            
            logger.info("VectorStore initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize VectorStore: {e}")
            raise
    
    def _get_or_create_collection(self, name: str):
        """Get or create a ChromaDB collection"""
        try:
            return self.client.get_or_create_collection(
                name=name,
                metadata={"description": f"Collection for {name}"}
            )
        except Exception as e:
            logger.error(f"Failed to create collection {name}: {e}")
            raise
    
    def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for a list of texts"""
        try:
            embeddings = self.embedding_model.encode(texts, show_progress_bar=False)
            return embeddings.tolist()
        except Exception as e:
            logger.error(f"Failed to generate embeddings: {e}")
            return []
    
    def add_jobs(self, jobs: List[Dict[str, Any]]) -> bool:
        """Add job listings to vector store"""
        try:
            documents = []
            metadatas = []
            ids = []
            
            for job in jobs:
                # Create searchable document text
                doc_text = f"{job.get('title', '')} {job.get('organization', '')} {job.get('description', '')} {job.get('location', '')}"
                documents.append(doc_text)
                
                # Metadata for filtering
                metadatas.append({
                    "job_id": str(job.get('unique_id', '')),
                    "organization": job.get('organization', ''),
                    "deadline": job.get('deadline', ''),
                    "location": job.get('location', ''),
                    "title": job.get('title', '')
                })
                
                ids.append(str(job.get('unique_id', f"job_{len(ids)}")))
            
            # Generate embeddings
            embeddings = self.generate_embeddings(documents)
            
            # Add to collection
            self.jobs_collection.add(
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=ids
            )
            
            logger.info(f"Added {len(jobs)} jobs to vector store")
            return True
        except Exception as e:
            logger.error(f"Failed to add jobs: {e}")
            return False
    
    def add_faqs(self, faqs: List[Dict[str, str]]) -> bool:
        """Add FAQs to vector store"""
        try:
            documents = []
            metadatas = []
            ids = []
            
            for idx, faq in enumerate(faqs):
                documents.append(f"{faq.get('question', '')} {faq.get('answer', '')}")
                metadatas.append({
                    "question": faq.get('question', ''),
                    "category": faq.get('category', 'general')
                })
                ids.append(f"faq_{idx}")
            
            embeddings = self.generate_embeddings(documents)
            
            self.faqs_collection.add(
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=ids
            )
            
            logger.info(f"Added {len(faqs)} FAQs to vector store")
            return True
        except Exception as e:
            logger.error(f"Failed to add FAQs: {e}")
            return False
    
    def add_materials(self, materials: List[Dict[str, str]]) -> bool:
        """Add study materials to vector store"""
        try:
            documents = []
            metadatas = []
            ids = []
            
            for idx, material in enumerate(materials):
                documents.append(material.get('content', ''))
                metadatas.append({
                    "title": material.get('title', ''),
                    "topic": material.get('topic', ''),
                    "difficulty": material.get('difficulty', 'medium')
                })
                ids.append(f"material_{idx}")
            
            embeddings = self.generate_embeddings(documents)
            
            self.materials_collection.add(
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=ids
            )
            
            logger.info(f"Added {len(materials)} materials to vector store")
            return True
        except Exception as e:
            logger.error(f"Failed to add materials: {e}")
            return False
    
    def search_jobs(self, query: str, n_results: int = 5, filter_dict: Optional[Dict] = None) -> List[Dict]:
        """Search for relevant jobs"""
        try:
            query_embedding = self.generate_embeddings([query])[0]
            
            results = self.jobs_collection.query(
                query_embeddings=[query_embedding],
                n_results=n_results,
                where=filter_dict if filter_dict else None
            )
            
            return self._format_results(results)
        except Exception as e:
            logger.error(f"Failed to search jobs: {e}")
            return []
    
    def search_faqs(self, query: str, n_results: int = 3) -> List[Dict]:
        """Search for relevant FAQs"""
        try:
            query_embedding = self.generate_embeddings([query])[0]
            
            results = self.faqs_collection.query(
                query_embeddings=[query_embedding],
                n_results=n_results
            )
            
            return self._format_results(results)
        except Exception as e:
            logger.error(f"Failed to search FAQs: {e}")
            return []
    
    def search_materials(self, query: str, n_results: int = 3) -> List[Dict]:
        """Search for relevant study materials"""
        try:
            query_embedding = self.generate_embeddings([query])[0]
            
            results = self.materials_collection.query(
                query_embeddings=[query_embedding],
                n_results=n_results
            )
            
            return self._format_results(results)
        except Exception as e:
            logger.error(f"Failed to search materials: {e}")
            return []
    
    def _format_results(self, results: Dict) -> List[Dict]:
        """Format ChromaDB results into readable format"""
        formatted = []
        
        if not results or 'documents' not in results:
            return formatted
        
        for i in range(len(results['documents'][0])):
            formatted.append({
                'document': results['documents'][0][i],
                'metadata': results['metadatas'][0][i] if 'metadatas' in results else {},
                'distance': results['distances'][0][i] if 'distances' in results else 0
            })
        
        return formatted
    
    def get_collection_stats(self) -> Dict[str, int]:
        """Get statistics about collections"""
        return {
            'jobs': self.jobs_collection.count(),
            'faqs': self.faqs_collection.count(),
            'materials': self.materials_collection.count()
        }
