# backend/database.py
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, TIMESTAMP, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

# PostgreSQL connection
DATABASE_URL = f"postgresql://{os.getenv('DB_USER', 'postgres')}:{os.getenv('DB_PASSWORD', 'your_password')}@localhost:5432/plant_doctor"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    diagnoses = relationship("Diagnosis", back_populates="user")

class Diagnosis(Base):
    __tablename__ = "diagnoses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    image_url = Column(Text, nullable=False)
    disease_name = Column(String(255))
    confidence = Column(Float)
    treatment_organic = Column(Text)
    treatment_chemical = Column(Text)
    prevention_tips = Column(Text)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    user = relationship("User", back_populates="diagnoses")
    feedback = relationship("Feedback", back_populates="diagnosis")

class Feedback(Base):
    __tablename__ = "feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    diagnosis_id = Column(Integer, ForeignKey("diagnoses.id"), nullable=False)
    was_helpful = Column(Boolean)
    user_comment = Column(Text)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    diagnosis = relationship("Diagnosis", back_populates="feedback")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()