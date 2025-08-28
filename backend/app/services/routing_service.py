from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.models import Advisor, Skill, Query
from app.ai.openai_service import openai_service
import numpy as np

class RoutingService:
    def __init__(self):
        pass
    
    async def find_best_advisors(self, db: Session, query_content: str, required_skills: List[str], complexity_score: float) -> List[Dict[str, Any]]:
        """Find the best advisors for a given query."""
        try:
            # Get all available advisors
            available_advisors = db.query(Advisor).filter(
                and_(
                    Advisor.availability == True,
                    Advisor.current_load < 5  # Max load threshold
                )
            ).all()
            
            if not available_advisors:
                return []
            
            # Calculate advisor scores
            advisor_scores = []
            
            for advisor in available_advisors:
                score = await self._calculate_advisor_score(
                    advisor, query_content, required_skills, complexity_score
                )
                
                advisor_scores.append({
                    "advisor": advisor,
                    "score": score,
                    "match_reason": self._get_match_reason(advisor, required_skills, complexity_score)
                })
            
            # Sort by score (highest first) and return top 3
            advisor_scores.sort(key=lambda x: x["score"], reverse=True)
            
            return advisor_scores[:3]
            
        except Exception as e:
            print(f"Error finding best advisors: {e}")
            return []
    
    async def _calculate_advisor_score(self, advisor: Advisor, query_content: str, required_skills: List[str], complexity_score: float) -> float:
        """Calculate a comprehensive score for advisor matching."""
        try:
            score = 0.0
            
            # 1. Skill match (40% weight)
            skill_score = self._calculate_skill_match(advisor, required_skills)
            score += skill_score * 0.4
            
            # 2. Performance score (30% weight)
            performance_score = self._calculate_performance_score(advisor)
            score += performance_score * 0.3
            
            # 3. Load balance score (20% weight)
            load_score = self._calculate_load_score(advisor)
            score += load_score * 0.2
            
            # 4. Expertise level match (10% weight)
            expertise_score = self._calculate_expertise_match(advisor, complexity_score)
            score += expertise_score * 0.1
            
            return score
            
        except Exception as e:
            print(f"Error calculating advisor score: {e}")
            return 0.0
    
    def _calculate_skill_match(self, advisor: Advisor, required_skills: List[str]) -> float:
        """Calculate skill match score."""
        try:
            advisor_skill_names = [skill.name.lower() for skill in advisor.skills]
            required_skills_lower = [skill.lower() for skill in required_skills]
            
            if not required_skills_lower:
                return 0.5  # Default score if no skills specified
            
            # Calculate intersection
            matches = sum(1 for skill in required_skills_lower if any(skill in advisor_skill for advisor_skill in advisor_skill_names))
            
            # Calculate score based on match ratio
            match_ratio = matches / len(required_skills_lower)
            
            # Bonus for having additional relevant skills
            bonus = min(0.2, len(advisor_skill_names) * 0.02)
            
            return min(1.0, match_ratio + bonus)
            
        except Exception as e:
            print(f"Error calculating skill match: {e}")
            return 0.0
    
    def _calculate_performance_score(self, advisor: Advisor) -> float:
        """Calculate performance score based on ratings and query count."""
        try:
            if advisor.total_queries_handled == 0:
                return 0.5  # Default score for new advisors
            
            # Base score from average rating (0-5 scale)
            rating_score = advisor.average_rating / 5.0
            
            # Experience bonus (more queries = more experience)
            experience_bonus = min(0.2, advisor.total_queries_handled / 100.0)
            
            return min(1.0, rating_score + experience_bonus)
            
        except Exception as e:
            print(f"Error calculating performance score: {e}")
            return 0.5
    
    def _calculate_load_score(self, advisor: Advisor) -> float:
        """Calculate load balance score (lower load = higher score)."""
        try:
            # Inverse relationship: lower load = higher score
            max_load = 5
            load_ratio = advisor.current_load / max_load
            
            # Score decreases linearly with load
            return max(0.1, 1.0 - load_ratio)
            
        except Exception as e:
            print(f"Error calculating load score: {e}")
            return 0.5
    
    def _calculate_expertise_match(self, advisor: Advisor, complexity_score: float) -> float:
        """Calculate expertise level match with query complexity."""
        try:
            expertise_levels = {
                "junior": 0.3,
                "senior": 0.6,
                "expert": 0.9
            }
            
            advisor_expertise = expertise_levels.get(advisor.expertise_level, 0.5)
            
            # Normalize complexity score to 0-1
            normalized_complexity = complexity_score / 100.0
            
            # Calculate match (closer values = higher score)
            difference = abs(advisor_expertise - normalized_complexity)
            match_score = 1.0 - difference
            
            return max(0.1, match_score)
            
        except Exception as e:
            print(f"Error calculating expertise match: {e}")
            return 0.5
    
    def _get_match_reason(self, advisor: Advisor, required_skills: List[str], complexity_score: float) -> str:
        """Generate human-readable reason for advisor match."""
        try:
            reasons = []
            
            # Skill match reason
            advisor_skill_names = [skill.name for skill in advisor.skills]
            matching_skills = [skill for skill in required_skills if any(skill.lower() in advisor_skill.lower() for advisor_skill in advisor_skill_names)]
            
            if matching_skills:
                reasons.append(f"Expertise in: {', '.join(matching_skills[:3])}")
            
            # Performance reason
            if advisor.average_rating >= 4.0:
                reasons.append(f"High performance rating ({advisor.average_rating:.1f}/5.0)")
            
            # Load reason
            if advisor.current_load <= 2:
                reasons.append("Currently available with low workload")
            
            # Expertise reason
            if complexity_score > 70 and advisor.expertise_level == "expert":
                reasons.append("Expert level advisor for complex query")
            
            return "; ".join(reasons) if reasons else "General advisor match"
            
        except Exception as e:
            print(f"Error generating match reason: {e}")
            return "Advisor match"
    
    async def assign_query_to_advisor(self, db: Session, query_id: int, advisor_id: int) -> bool:
        """Assign a query to an advisor and update their load."""
        try:
            # Get query and advisor
            query = db.query(Query).filter(Query.id == query_id).first()
            advisor = db.query(Advisor).filter(Advisor.id == advisor_id).first()
            
            if not query or not advisor:
                return False
            
            # Update query
            query.assigned_advisor_id = advisor_id
            query.status = "assigned"
            
            # Update advisor load
            advisor.current_load += 1
            
            db.commit()
            return True
            
        except Exception as e:
            print(f"Error assigning query to advisor: {e}")
            db.rollback()
            return False
    
    async def update_advisor_metrics(self, db: Session, advisor_id: int, rating: int) -> bool:
        """Update advisor performance metrics after feedback."""
        try:
            advisor = db.query(Advisor).filter(Advisor.id == advisor_id).first()
            if not advisor:
                return False
            
            # Update average rating
            total_ratings = advisor.total_queries_handled
            current_avg = advisor.average_rating
            
            if total_ratings == 0:
                new_avg = rating
            else:
                new_avg = ((current_avg * total_ratings) + rating) / (total_ratings + 1)
            
            advisor.average_rating = new_avg
            advisor.total_queries_handled += 1
            
            # Decrease current load
            advisor.current_load = max(0, advisor.current_load - 1)
            
            db.commit()
            return True
            
        except Exception as e:
            print(f"Error updating advisor metrics: {e}")
            db.rollback()
            return False

# Global instance
routing_service = RoutingService()
