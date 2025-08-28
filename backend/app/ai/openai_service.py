import openai
from typing import List, Dict, Any, Tuple
import numpy as np
from app.core.config import settings

# Configure OpenAI client
if settings.openai_api_key:
    client = openai.OpenAI(api_key=settings.openai_api_key)
else:
    client = None

class OpenAIService:
    def __init__(self):
        self.client = client
    
    async def classify_query(self, query_content: str) -> Dict[str, Any]:
        """Classify query for domain, complexity, and policy relevance."""
        if not self.client:
            # Fallback classification without OpenAI
            return {
                "domain": "general",
                "complexity_score": 50.0,
                "policy_relevance": 30.0,
                "required_skills": ["general"]
            }
        
        try:
            response = await self.client.chat.completions.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": """Analyze the following query and provide:
                        1. Domain (AI, policy, technical, business, legal, financial, etc.)
                        2. Complexity score (0-100)
                        3. Policy relevance score (0-100)
                        4. Key skills required
                        
                        Respond in JSON format:
                        {
                            "domain": "string",
                            "complexity_score": float,
                            "policy_relevance": float,
                            "required_skills": ["skill1", "skill2"]
                        }"""
                    },
                    {
                        "role": "user",
                        "content": f"Query: {query_content}"
                    }
                ],
                temperature=0.3
            )
            
            # Parse the response
            content = response.choices[0].message.content
            # Extract JSON from response
            import json
            import re
            
            # Find JSON in the response
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group())
            else:
                # Fallback parsing
                result = {
                    "domain": "general",
                    "complexity_score": 50.0,
                    "policy_relevance": 30.0,
                    "required_skills": ["general"]
                }
            
            return result
            
        except Exception as e:
            print(f"Error in query classification: {e}")
            return {
                "domain": "general",
                "complexity_score": 50.0,
                "policy_relevance": 30.0,
                "required_skills": ["general"]
            }
    
    async def generate_embeddings(self, text: str) -> List[float]:
        """Generate embeddings for semantic search."""
        if not self.client:
            # Return dummy embeddings
            return [0.0] * 1536
        
        try:
            response = await self.client.embeddings.acreate(
                model="text-embedding-ada-002",
                input=text
            )
            return response.data[0].embedding
        except Exception as e:
            print(f"Error generating embeddings: {e}")
            return [0.0] * 1536  # Default embedding size
    
    async def generate_ai_draft(self, query_content: str, domain: str) -> str:
        """Generate AI draft response for the query."""
        if not self.client:
            # Fallback response without OpenAI
            return f"""Thank you for your query about {domain}. 

This is a sample AI-generated response. In a production environment with a valid OpenAI API key, this would be a comprehensive, well-structured response tailored to your specific query.

For now, please work with your assigned advisor to develop a detailed response to your query: "{query_content}"

The advisor will help you with:
- Detailed analysis and recommendations
- Industry best practices
- Implementation strategies
- Risk assessment and mitigation"""
        
        try:
            response = await self.client.chat.completions.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": f"You are an expert advisor in {domain}. Provide a comprehensive, well-structured response to the user's query. Include relevant context, examples, and actionable advice."
                    },
                    {
                        "role": "user",
                        "content": f"Query: {query_content}"
                    }
                ],
                temperature=0.7,
                max_tokens=1000
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            print(f"Error generating AI draft: {e}")
            return "I apologize, but I'm unable to generate a response at this time. Please try again later."
    
    async def calculate_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """Calculate cosine similarity between two embeddings."""
        try:
            vec1 = np.array(embedding1)
            vec2 = np.array(embedding2)
            
            # Normalize vectors
            norm1 = np.linalg.norm(vec1)
            norm2 = np.linalg.norm(vec2)
            
            if norm1 == 0 or norm2 == 0:
                return 0.0
            
            # Calculate cosine similarity
            similarity = np.dot(vec1, vec2) / (norm1 * norm2)
            return float(similarity)
            
        except Exception as e:
            print(f"Error calculating similarity: {e}")
            return 0.0
    
    async def enhance_response(self, original_response: str, feedback: str) -> str:
        """Enhance response based on user feedback."""
        if not self.client:
            return original_response
        
        try:
            response = await self.client.chat.completions.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert advisor. Improve the following response based on the user's feedback while maintaining the core message and structure."
                    },
                    {
                        "role": "user",
                        "content": f"Original response: {original_response}\n\nUser feedback: {feedback}\n\nPlease provide an improved version."
                    }
                ],
                temperature=0.5,
                max_tokens=800
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            print(f"Error enhancing response: {e}")
            return original_response

# Global instance
openai_service = OpenAIService()
