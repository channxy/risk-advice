from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# Association table for advisor skills
advisor_skills = Table(
    'advisor_skills',
    Base.metadata,
    Column('advisor_id', Integer, ForeignKey('advisors.id')),
    Column('skill_id', Integer, ForeignKey('skills.id'))
)

class Advisor(Base):
    __tablename__ = "advisors"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    department = Column(String(100))
    expertise_level = Column(String(50))  # junior, senior, expert
    availability = Column(Boolean, default=True)
    current_load = Column(Integer, default=0)
    total_queries_handled = Column(Integer, default=0)
    average_rating = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    skills = relationship("Skill", secondary=advisor_skills, back_populates="advisors")
    queries = relationship("Query", back_populates="assigned_advisor")
    feedback = relationship("Feedback", back_populates="advisor")

class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(100))  # technical, policy, business, etc.
    description = Column(Text)
    
    # Relationships
    advisors = relationship("Advisor", secondary=advisor_skills, back_populates="skills")

class Query(Base):
    __tablename__ = "queries"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    domain = Column(String(100))  # AI, policy, technical, business, etc.
    complexity_score = Column(Float)  # 0-100
    policy_relevance = Column(Float)  # 0-100
    status = Column(String(50), default="pending")  # pending, assigned, in_progress, completed
    ai_draft = Column(Text)
    final_response = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Foreign keys
    assigned_advisor_id = Column(Integer, ForeignKey("advisors.id"))
    
    # Relationships
    assigned_advisor = relationship("Advisor", back_populates="queries")
    feedback = relationship("Feedback", back_populates="query")

class Feedback(Base):
    __tablename__ = "feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    rating = Column(Integer)  # 1-5
    comment = Column(Text)
    helpful = Column(Boolean)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Foreign keys
    query_id = Column(Integer, ForeignKey("queries.id"))
    advisor_id = Column(Integer, ForeignKey("advisors.id"))
    
    # Relationships
    query = relationship("Query", back_populates="feedback")
    advisor = relationship("Advisor", back_populates="feedback")
