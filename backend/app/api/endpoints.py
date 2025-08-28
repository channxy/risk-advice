from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import json

from app.core.database import get_db
from app.models.models import Query, Advisor, Skill, Feedback
from app.api.schemas import (
    QueryCreate, QueryResponse, AdvisorResponse, FeedbackCreate, 
    FeedbackResponse, RoutingResponse, DashboardResponse, WorkspaceUpdate,
    WorkspaceResponse
)
from app.services.routing_service import routing_service
from app.ai.openai_service import openai_service

router = APIRouter()

# WebSocket connections for real-time updates
active_connections: List[WebSocket] = []

async def notify_clients(message: str):
    """Send message to all connected WebSocket clients."""
    for connection in active_connections:
        try:
            await connection.send_text(message)
        except:
            active_connections.remove(connection)

@router.post("/queries/", response_model=RoutingResponse)
async def submit_query(query: QueryCreate, db: Session = Depends(get_db)):
    """Submit a new query and get AI classification and advisor routing."""
    try:
        # Create query
        db_query = Query(
            title=query.title,
            content=query.content,
            status="pending"
        )
        db.add(db_query)
        db.flush()  # Get the ID
        
        # AI classification
        classification = await openai_service.classify_query(query.content)
        
        # Update query with classification results
        db_query.domain = classification.get("domain", "general")
        db_query.complexity_score = classification.get("complexity_score", 50.0)
        db_query.policy_relevance = classification.get("policy_relevance", 30.0)
        
        # Generate AI draft
        ai_draft = await openai_service.generate_ai_draft(
            query.content, 
            classification.get("domain", "general")
        )
        db_query.ai_draft = ai_draft
        
        db.commit()
        
        # Find best advisors
        required_skills = classification.get("required_skills", [])
        matches = await routing_service.find_best_advisors(
            db, query.content, required_skills, db_query.complexity_score
        )
        
        # Convert to response format
        advisor_matches = []
        for match in matches:
            advisor_matches.append({
                "advisor": match["advisor"],
                "score": match["score"],
                "match_reason": match["match_reason"]
            })
        
        # Notify clients of new query
        await notify_clients(json.dumps({
            "type": "new_query",
            "query_id": db_query.id,
            "title": db_query.title
        }))
        
        return RoutingResponse(
            query_id=db_query.id,
            matches=advisor_matches,
            classification=classification
        )
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/queries/", response_model=List[QueryResponse])
async def get_queries(db: Session = Depends(get_db)):
    """Get all queries."""
    queries = db.query(Query).all()
    return queries

@router.get("/queries/{query_id}", response_model=QueryResponse)
async def get_query(query_id: int, db: Session = Depends(get_db)):
    """Get a specific query."""
    query = db.query(Query).filter(Query.id == query_id).first()
    if not query:
        raise HTTPException(status_code=404, detail="Query not found")
    return query

@router.post("/queries/{query_id}/assign/{advisor_id}")
async def assign_query(query_id: int, advisor_id: int, db: Session = Depends(get_db)):
    """Assign a query to an advisor."""
    success = await routing_service.assign_query_to_advisor(db, query_id, advisor_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to assign query")
    
    # Notify clients
    await notify_clients(json.dumps({
        "type": "query_assigned",
        "query_id": query_id,
        "advisor_id": advisor_id
    }))
    
    return {"message": "Query assigned successfully"}

@router.get("/advisors/", response_model=List[AdvisorResponse])
async def get_advisors(db: Session = Depends(get_db)):
    """Get all advisors."""
    advisors = db.query(Advisor).all()
    return advisors

@router.get("/advisors/{advisor_id}", response_model=AdvisorResponse)
async def get_advisor(advisor_id: int, db: Session = Depends(get_db)):
    """Get a specific advisor."""
    advisor = db.query(Advisor).filter(Advisor.id == advisor_id).first()
    if not advisor:
        raise HTTPException(status_code=404, detail="Advisor not found")
    return advisor

@router.get("/skills/", response_model=List[Dict[str, Any]])
async def get_skills(db: Session = Depends(get_db)):
    """Get all skills."""
    skills = db.query(Skill).all()
    return [{"id": skill.id, "name": skill.name, "category": skill.category} for skill in skills]

@router.post("/feedback/", response_model=FeedbackResponse)
async def submit_feedback(feedback: FeedbackCreate, db: Session = Depends(get_db)):
    """Submit feedback for a query."""
    try:
        # Create feedback
        db_feedback = Feedback(
            rating=feedback.rating,
            comment=feedback.comment,
            helpful=feedback.helpful,
            query_id=feedback.query_id,
            advisor_id=feedback.advisor_id
        )
        db.add(db_feedback)
        
        # Update advisor metrics
        await routing_service.update_advisor_metrics(db, feedback.advisor_id, feedback.rating)
        
        # Update query status
        query = db.query(Query).filter(Query.id == feedback.query_id).first()
        if query:
            query.status = "completed"
        
        db.commit()
        
        # Notify clients
        await notify_clients(json.dumps({
            "type": "feedback_submitted",
            "query_id": feedback.query_id,
            "advisor_id": feedback.advisor_id,
            "rating": feedback.rating
        }))
        
        return db_feedback
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/dashboard/", response_model=DashboardResponse)
async def get_dashboard(db: Session = Depends(get_db)):
    """Get dashboard data including stats, heatmaps, and distributions."""
    try:
        # Basic stats
        total_queries = db.query(Query).count()
        pending_queries = db.query(Query).filter(Query.status == "pending").count()
        completed_queries = db.query(Query).filter(Query.status == "completed").count()
        
        # Average complexity
        complexity_scores = [q.complexity_score for q in db.query(Query).all() if q.complexity_score]
        average_complexity = sum(complexity_scores) / len(complexity_scores) if complexity_scores else 0
        
        # Average rating
        ratings = [f.rating for f in db.query(Feedback).all() if f.rating]
        average_rating = sum(ratings) / len(ratings) if ratings else 0
        
        stats = {
            "total_queries": total_queries,
            "pending_queries": pending_queries,
            "completed_queries": completed_queries,
            "average_complexity": average_complexity,
            "average_rating": average_rating
        }
        
        # Skill heatmap data
        skill_heatmap = []
        advisors = db.query(Advisor).all()
        for advisor in advisors:
            for skill in advisor.skills:
                # Calculate proficiency based on advisor's performance and experience
                proficiency = min(1.0, (advisor.average_rating / 5.0) + (advisor.total_queries_handled / 50.0))
                skill_heatmap.append({
                    "advisor_name": advisor.name,
                    "skill_name": skill.name,
                    "proficiency": proficiency
                })
        
        # Complexity distribution
        complexity_ranges = [
            (0, 20, "0-20"),
            (21, 40, "21-40"),
            (41, 60, "41-60"),
            (61, 80, "61-80"),
            (81, 100, "81-100")
        ]
        
        complexity_distribution = []
        for min_val, max_val, range_name in complexity_ranges:
            count = db.query(Query).filter(
                Query.complexity_score >= min_val,
                Query.complexity_score <= max_val
            ).count()
            complexity_distribution.append({
                "range": range_name,
                "count": count
            })
        
        # Advisor loads
        advisor_loads = []
        for advisor in advisors:
            advisor_loads.append({
                "advisor_name": advisor.name,
                "current_load": advisor.current_load,
                "availability": advisor.availability,
                "average_rating": advisor.average_rating
            })
        
        return DashboardResponse(
            stats=stats,
            skill_heatmap=skill_heatmap,
            complexity_distribution=complexity_distribution,
            advisor_loads=advisor_loads
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/workspace/{query_id}", response_model=WorkspaceResponse)
async def get_workspace(query_id: int, db: Session = Depends(get_db)):
    """Get workspace data for a specific query."""
    query = db.query(Query).filter(Query.id == query_id).first()
    if not query:
        raise HTTPException(status_code=404, detail="Query not found")
    
    assigned_advisor = None
    if query.assigned_advisor_id:
        assigned_advisor = db.query(Advisor).filter(Advisor.id == query.assigned_advisor_id).first()
    
    return WorkspaceResponse(
        query=query,
        assigned_advisor=assigned_advisor,
        ai_draft=query.ai_draft,
        final_response=query.final_response,
        status=query.status
    )

@router.put("/workspace/{query_id}")
async def update_workspace(query_id: int, update: WorkspaceUpdate, db: Session = Depends(get_db)):
    """Update workspace data for a specific query."""
    query = db.query(Query).filter(Query.id == query_id).first()
    if not query:
        raise HTTPException(status_code=404, detail="Query not found")
    
    if update.ai_draft is not None:
        query.ai_draft = update.ai_draft
    if update.final_response is not None:
        query.final_response = update.final_response
    if update.status is not None:
        query.status = update.status
    
    db.commit()
    
    # Notify clients
    await notify_clients(json.dumps({
        "type": "workspace_updated",
        "query_id": query_id
    }))
    
    return {"message": "Workspace updated successfully"}

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates."""
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.remove(websocket)
