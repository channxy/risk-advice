from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models.models import Base, Advisor, Skill, Query, Feedback
from app.ai.openai_service import openai_service
import asyncio

def init_db():
    """Initialize database with sample data."""
    db = SessionLocal()
    
    try:
        # Create tables
        Base.metadata.create_all(bind=engine)
        
        # Check if data already exists
        if db.query(Advisor).count() > 0:
            print("Database already initialized with data.")
            return
        
        # Create skills
        skills_data = [
            {"name": "Artificial Intelligence", "category": "technical", "description": "Expertise in AI/ML technologies"},
            {"name": "Machine Learning", "category": "technical", "description": "ML algorithms and models"},
            {"name": "Policy Analysis", "category": "policy", "description": "Policy development and analysis"},
            {"name": "Regulatory Compliance", "category": "legal", "description": "Compliance and regulatory matters"},
            {"name": "Data Science", "category": "technical", "description": "Data analysis and visualization"},
            {"name": "Cybersecurity", "category": "technical", "description": "Security and privacy"},
            {"name": "Business Strategy", "category": "business", "description": "Strategic planning and business development"},
            {"name": "Financial Analysis", "category": "financial", "description": "Financial modeling and analysis"},
            {"name": "Risk Management", "category": "business", "description": "Risk assessment and mitigation"},
            {"name": "Ethics", "category": "policy", "description": "Ethical considerations and frameworks"},
            {"name": "Privacy Law", "category": "legal", "description": "Privacy regulations and compliance"},
            {"name": "Cloud Computing", "category": "technical", "description": "Cloud infrastructure and services"}
        ]
        
        skills = []
        for skill_data in skills_data:
            skill = Skill(**skill_data)
            db.add(skill)
            skills.append(skill)
        
        db.commit()
        
        # Create advisors
        advisors_data = [
            {
                "name": "Dr. Sarah Chen",
                "email": "sarah.chen@advisorconnect.com",
                "department": "AI Research",
                "expertise_level": "expert",
                "skills": ["Artificial Intelligence", "Machine Learning", "Data Science"],
                "average_rating": 4.8,
                "total_queries_handled": 45
            },
            {
                "name": "Michael Rodriguez",
                "email": "michael.rodriguez@advisorconnect.com",
                "department": "Policy",
                "expertise_level": "senior",
                "skills": ["Policy Analysis", "Regulatory Compliance", "Ethics"],
                "average_rating": 4.6,
                "total_queries_handled": 32
            },
            {
                "name": "Dr. Emily Watson",
                "email": "emily.watson@advisorconnect.com",
                "department": "Legal",
                "expertise_level": "expert",
                "skills": ["Privacy Law", "Regulatory Compliance", "Ethics"],
                "average_rating": 4.9,
                "total_queries_handled": 38
            },
            {
                "name": "James Thompson",
                "email": "james.thompson@advisorconnect.com",
                "department": "Cybersecurity",
                "expertise_level": "senior",
                "skills": ["Cybersecurity", "Privacy Law", "Risk Management"],
                "average_rating": 4.4,
                "total_queries_handled": 28
            },
            {
                "name": "Lisa Park",
                "email": "lisa.park@advisorconnect.com",
                "department": "Business Development",
                "expertise_level": "senior",
                "skills": ["Business Strategy", "Financial Analysis", "Risk Management"],
                "average_rating": 4.5,
                "total_queries_handled": 35
            },
            {
                "name": "David Kim",
                "email": "david.kim@advisorconnect.com",
                "department": "Cloud Architecture",
                "expertise_level": "expert",
                "skills": ["Cloud Computing", "Cybersecurity", "Data Science"],
                "average_rating": 4.7,
                "total_queries_handled": 42
            },
            {
                "name": "Alex Johnson",
                "email": "alex.johnson@advisorconnect.com",
                "department": "AI Ethics",
                "expertise_level": "junior",
                "skills": ["Ethics", "Policy Analysis", "Artificial Intelligence"],
                "average_rating": 4.2,
                "total_queries_handled": 15
            },
            {
                "name": "Maria Garcia",
                "email": "maria.garcia@advisorconnect.com",
                "department": "Data Privacy",
                "expertise_level": "senior",
                "skills": ["Privacy Law", "Data Science", "Regulatory Compliance"],
                "average_rating": 4.6,
                "total_queries_handled": 29
            },
            {
                "name": "Robert Wilson",
                "email": "robert.wilson@advisorconnect.com",
                "department": "Financial Services",
                "expertise_level": "expert",
                "skills": ["Financial Analysis", "Risk Management", "Business Strategy"],
                "average_rating": 4.8,
                "total_queries_handled": 41
            },
            {
                "name": "Jennifer Lee",
                "email": "jennifer.lee@advisorconnect.com",
                "department": "ML Engineering",
                "expertise_level": "junior",
                "skills": ["Machine Learning", "Data Science", "Cloud Computing"],
                "average_rating": 4.1,
                "total_queries_handled": 12
            }
        ]
        
        advisors = []
        for advisor_data in advisors_data:
            # Get skills for this advisor
            advisor_skills = []
            for skill_name in advisor_data["skills"]:
                skill = db.query(Skill).filter(Skill.name == skill_name).first()
                if skill:
                    advisor_skills.append(skill)
            
            # Create advisor
            advisor = Advisor(
                name=advisor_data["name"],
                email=advisor_data["email"],
                department=advisor_data["department"],
                expertise_level=advisor_data["expertise_level"],
                average_rating=advisor_data["average_rating"],
                total_queries_handled=advisor_data["total_queries_handled"],
                skills=advisor_skills
            )
            db.add(advisor)
            advisors.append(advisor)
        
        db.commit()
        
        # Create sample queries
        sample_queries = [
            {
                "title": "AI Ethics Guidelines Implementation",
                "content": "We need to implement comprehensive AI ethics guidelines for our organization. What are the key considerations for developing and enforcing these guidelines?",
                "domain": "AI",
                "complexity_score": 85.0,
                "policy_relevance": 90.0
            },
            {
                "title": "Data Privacy Compliance for ML Models",
                "content": "Our machine learning models process sensitive customer data. How can we ensure compliance with GDPR and other privacy regulations?",
                "domain": "technical",
                "complexity_score": 75.0,
                "policy_relevance": 80.0
            },
            {
                "title": "Cloud Security Best Practices",
                "content": "We're migrating our AI infrastructure to the cloud. What are the essential security measures we should implement?",
                "domain": "technical",
                "complexity_score": 70.0,
                "policy_relevance": 60.0
            },
            {
                "title": "Financial Risk Assessment for AI Projects",
                "content": "How should we assess and manage financial risks associated with large-scale AI implementation projects?",
                "domain": "business",
                "complexity_score": 65.0,
                "policy_relevance": 40.0
            },
            {
                "title": "Regulatory Compliance for AI Systems",
                "content": "What are the current regulatory requirements for AI systems in healthcare, and how do we ensure compliance?",
                "domain": "policy",
                "complexity_score": 90.0,
                "policy_relevance": 95.0
            }
        ]
        
        for query_data in sample_queries:
            query = Query(
                title=query_data["title"],
                content=query_data["content"],
                domain=query_data["domain"],
                complexity_score=query_data["complexity_score"],
                policy_relevance=query_data["policy_relevance"],
                status="pending"
            )
            db.add(query)
        
        db.commit()
        
        print("Database initialized successfully with sample data!")
        print(f"Created {len(skills)} skills")
        print(f"Created {len(advisors)} advisors")
        print(f"Created {len(sample_queries)} sample queries")
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
