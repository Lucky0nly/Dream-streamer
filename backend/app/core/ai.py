import random
import asyncio
from typing import List, Dict, Any

class GeminiClient:
    """
    Client for interacting with Google Gemini 2.5 Flash.
    Currently running in MOCK mode for MVP/Dev without API Key.
    """
    
    def __init__(self, api_key: str = None):
        self.api_key = api_key
        # In real impl, would init google.generativeai client here
        
    async def extract_motifs(self, text: str) -> Dict[str, Any]:
        """
        Extracts mood and semantic tags from dream text.
        """
        # Mock Latency
        await asyncio.sleep(1)
        
        # Simple keyword extraction for "mock" intelligence
        text_lower = text.lower()
        tags = []
        if "fly" in text_lower or "sky" in text_lower: tags.append("flying")
        if "run" in text_lower or "chase" in text_lower: tags.append("chase")
        if "water" in text_lower or "ocean" in text_lower: tags.append("water")
        if "dark" in text_lower or "night" in text_lower: tags.append("dark")
        
        mood = "neutral"
        if "calm" in text_lower: mood = "calm"
        elif "scary" in text_lower or "fear" in text_lower: mood = "scary"
        elif "happy" in text_lower or "joy" in text_lower: mood = "joyful"
        
        return {
            "mood": mood,
            "tags": tags
        }

    async def generate_embedding(self, text: str) -> List[float]:
        """
        Generates 1536-dimensional embedding vector.
        """
        # Mock Latency
        await asyncio.sleep(0.5)
        
        # Generate random vector
        result = [random.random() for _ in range(1536)]
        return result

    async def generate_image(self, prompt: str) -> str:
        """
        Generates a preview image URL.
        """
        await asyncio.sleep(2)
        # Return a placeholder from a stock site based on keywords?
        # Or just a static one for now.
        return "https://images.unsplash.com/photo-1483086431886-3590a88317fe?w=500&q=80"

# Global instance
ai_client = GeminiClient()
