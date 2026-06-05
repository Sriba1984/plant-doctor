# backend/vision_ai.py
from google.cloud import vision
import os
from dotenv import load_dotenv

load_dotenv()

def analyze_plant_image(image_bytes):
    """
    Send image to Google Vision API and detect plant diseases/labels
    """
    # Initialize Vision API client (uses GOOGLE_APPLICATION_CREDENTIALS or API key)
    # For API key, we need to use a different approach
    from google.api_core.client_options import ClientOptions
    from google.cloud.vision_v1 import ImageAnnotatorClient
    
    # Use API key directly
    api_key = os.getenv('GOOGLE_VISION_API_KEY')
    client_options = ClientOptions(
        api_endpoint="vision.googleapis.com",
        credentials_file=None,
        api_key=api_key
    )
    client = ImageAnnotatorClient(client_options=client_options)
    
    # Prepare image
    image = vision.Image(content=image_bytes)
    
    # Detect labels
    response = client.label_detection(image=image)
    labels = response.label_annotations
    
    # Extract labels
    detected_labels = []
    for label in labels:
        detected_labels.append({
            "description": label.description,
            "confidence": label.score
        })
    
    # Simple plant disease mapping
    disease_mapping = {
        "leaf": "General leaf issue - needs closer examination",
        "brown": "Possible leaf spot or fungal infection",
        "yellow": "Possible nutrient deficiency or overwatering",
        "spot": "Likely fungal leaf spot",
        "wilt": "Possible bacterial wilt or water stress",
        "mildew": "Powdery mildew detected",
        "rust": "Rust fungus detected"
    }
    
    disease = "No clear disease detected"
    confidence = 0.5
    
    for label in detected_labels:
        description_lower = label["description"].lower()
        for keyword, diagnosis in disease_mapping.items():
            if keyword in description_lower:
                disease = diagnosis
                confidence = label["confidence"]
                break
    
    treatments = get_treatment_for_disease(disease)
    
    return {
        "disease_name": disease,
        "confidence": confidence,
        "detected_labels": detected_labels[:10],
        "treatment_organic": treatments.get("organic", "Remove affected leaves, improve air circulation"),
        "treatment_chemical": treatments.get("chemical", "Apply appropriate fungicide or bactericide"),
        "prevention_tips": treatments.get("prevention", "Water at base, ensure good drainage")
    }

def get_treatment_for_disease(disease):
    """Return treatment based on disease name"""
    treatments = {
        "Powdery mildew": {
            "organic": "Mix 1 tbsp baking soda + 1/2 tsp liquid soap in 1 gallon water. Spray weekly",
            "chemical": "Apply sulfur or potassium bicarbonate fungicide",
            "prevention": "Water at base, ensure good air circulation"
        },
        "leaf spot": {
            "organic": "Remove infected leaves. Apply neem oil every 7-14 days",
            "chemical": "Apply copper-based fungicide",
            "prevention": "Avoid overhead watering, clean up plant debris"
        },
        "nutrient deficiency": {
            "organic": "Add compost or organic fertilizer",
            "chemical": "Apply balanced NPK fertilizer (10-10-10)",
            "prevention": "Regular soil testing and proper fertilization schedule"
        },
        "Rust fungus": {
            "organic": "Remove infected leaves. Spray with baking soda solution",
            "chemical": "Apply myclobutanil or azoxystrobin fungicide",
            "prevention": "Keep foliage dry, improve air circulation"
        }
    }
    
    for key, treatment in treatments.items():
        if key.lower() in disease.lower():
            return treatment
    
    return {
        "organic": "Remove affected plant parts. Apply neem oil or compost tea",
        "chemical": "Consult local garden center for appropriate treatment",
        "prevention": "Maintain plant health with proper water, light, and nutrition"
    }