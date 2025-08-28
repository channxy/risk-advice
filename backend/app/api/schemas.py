from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

# Query schemas
class QueryBase(BaseModel):
    title: str
    content: str

class QueryCreate(QueryBase):
    pass

class QueryResponse(QueryBase):
    id: int
    domain: Optional[str] = None
    complexity_score: Optional[float] = None
    policy_relevance: Optional[float] = None
    status: str
    ai_draft: Optional[str] = None
    final_response: Optional[str] = None
    assigned_advisor_id: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Advisor schemas
class SkillBase(BaseModel):
    name: str
    category: Optional[str] = None
    description: Optional[str] = None

class SkillResponse(SkillBase):
    id: int

    class Config:
        from_attributes = True

class AdvisorBase(BaseModel):
    name: str
    email: str
    department: Optional[str] = None
    expertise_level: Optional[str] = None

class AdvisorResponse(AdvisorBase):
    id: int
    availability: bool
    current_load: int
    total_queries_handled: int
    average_rating: float
    skills: List[SkillResponse] = []
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Routing schemas
class AdvisorMatch(BaseModel):
    advisor: AdvisorResponse
    score: float
    match_reason: str

class RoutingResponse(BaseModel):
    query_id: int
    matches: List[AdvisorMatch]
    classification: Dict[str, Any]

# Feedback schemas
class FeedbackBase(BaseModel):
    rating: int
    comment: Optional[str] = None
    helpful: Optional[bool] = None

class FeedbackCreate(FeedbackBase):
    query_id: int
    advisor_id: int

class FeedbackResponse(FeedbackBase):
    id: int
    query_id: int
    advisor_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard schemas
class DashboardStats(BaseModel):
    total_queries: int
    pending_queries: int
    completed_queries: int
    average_complexity: float
    average_rating: float

class SkillHeatmapData(BaseModel):
    advisor_name: str
    skill_name: str
    proficiency: float

class ComplexityDistribution(BaseModel):
    range: str
    count: int

class DashboardResponse(BaseModel):
    stats: DashboardStats
    skill_heatmap: List[SkillHeatmapData]
    complexity_distribution: List[ComplexityDistribution]
    advisor_loads: List[Dict[str, Any]]

# Workspace schemas
class WorkspaceUpdate(BaseModel):
    query_id: int
    ai_draft: Optional[str] = None
    final_response: Optional[str] = None
    status: Optional[str] = None

class WorkspaceResponse(BaseModel):
    query: QueryResponse
    assigned_advisor: Optional[AdvisorResponse] = None
    ai_draft: Optional[str] = None
    final_response: Optional[str] = None
    status: str
