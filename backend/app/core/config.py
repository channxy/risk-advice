from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./advisorconnect.db"
    
    # OpenAI
    openai_api_key: str = ""
    
    # Application
    app_name: str = "AdvisorConnect GenAI"
    debug: bool = True
    
    # CORS
    allowed_origins: list = ["http://localhost:3000", "http://127.0.0.1:3000"]
    
    class Config:
        env_file = ".env"
        case_sensitive = False
        extra = "allow"

# Global settings instance
settings = Settings()

# Ensure OpenAI API key is set
if not settings.openai_api_key:
    print("⚠️  Warning: OPENAI_API_KEY environment variable is not set. AI features will not work.")
    print("   Please add your OpenAI API key to backend/.env")
