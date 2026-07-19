from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import os

app = FastAPI(title="Compliance Classifier Microservice")

MODEL_PATH = "model.pkl"
model = None

class CopyRequest(BaseModel):
    text: str

class CopyResponse(BaseModel):
    violation_probability: float
    is_violation: bool

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print(f"Loaded model from {MODEL_PATH}")
    else:
        print(f"Warning: {MODEL_PATH} not found. Run train.py first.")

@app.post("/predict", response_model=CopyResponse)
def predict(req: CopyRequest):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    # Predict probability of class 1 (violation)
    probs = model.predict_proba([req.text])[0]
    violation_prob = probs[1] if len(probs) > 1 else (1.0 if model.predict([req.text])[0] == 1 else 0.0)
    
    is_violation = violation_prob > 0.5
    
    return {
        "violation_probability": float(violation_prob),
        "is_violation": bool(is_violation)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
