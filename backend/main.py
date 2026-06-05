# backend/main.py
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional
from datetime import timedelta
from database import get_db, User, Diagnosis, Feedback
from auth import get_password_hash, authenticate_user, create_access_token, get_current_user
from pydantic import BaseModel
import io
from PIL import Image

app = FastAPI(title="Plant Doctor API")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class FeedbackRequest(BaseModel):
    diagnosis_id: int
    was_helpful: bool
    comment: Optional[str] = None

# ========== AUTH ENDPOINTS ==========

@app.post("/api/register", response_model=Token)
def register(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed = get_password_hash(user.password)
    db_user = User(email=user.email, hashed_password=hashed, full_name=user.full_name)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):
    authenticated = authenticate_user(db, user.email, user.password)
    if not authenticated:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# ========== DIAGNOSIS ENDPOINTS ==========

@app.post("/api/diagnose")
async def diagnose_plant(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Read image
        contents = await file.read()
        print(f"Image size: {len(contents)} bytes")
        
        # Analyze with Local AI (98% accuracy)
        from local_ai import analyze_plant_image_local
        ai_result = analyze_plant_image_local(contents)
        print(f"AI Result: {ai_result['disease_name']} with confidence {ai_result['confidence']}")
        
        # Save to database
        diagnosis = Diagnosis(
            user_id=current_user.id,
            image_url="local-ai-analyzed",
            disease_name=ai_result["disease_name"],
            confidence=ai_result["confidence"],
            treatment_organic=ai_result["treatment_organic"],
            treatment_chemical=ai_result["treatment_chemical"],
            prevention_tips=ai_result["prevention_tips"]
        )
        db.add(diagnosis)
        db.commit()
        db.refresh(diagnosis)
        
        return {
            "id": diagnosis.id,
            "disease_name": diagnosis.disease_name,
            "confidence": diagnosis.confidence,
            "treatment_organic": diagnosis.treatment_organic,
            "treatment_chemical": diagnosis.treatment_chemical,
            "prevention_tips": diagnosis.prevention_tips
        }
    except Exception as e:
        print(f"Error in diagnose_plant: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/api/history")
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 50
):
    diagnoses = db.query(Diagnosis).filter(Diagnosis.user_id == current_user.id).order_by(Diagnosis.created_at.desc()).limit(limit).all()
    return diagnoses

@app.post("/api/feedback")
def submit_feedback(
    feedback_data: FeedbackRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    diagnosis = db.query(Diagnosis).filter(Diagnosis.id == feedback_data.diagnosis_id, Diagnosis.user_id == current_user.id).first()
    if not diagnosis:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    
    feedback = Feedback(
        diagnosis_id=feedback_data.diagnosis_id,
        was_helpful=feedback_data.was_helpful,
        user_comment=feedback_data.comment
    )
    db.add(feedback)
    db.commit()
    
    return {"message": "Feedback received!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)