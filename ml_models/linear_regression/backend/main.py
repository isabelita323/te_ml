import joblib
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()
MODEL_PATH = Path(__file__).resolve().parent / "model" / "linear_regression_model.joblib"
model = joblib.load(MODEL_PATH)

class AreaInput(BaseModel):
    area: float = Field(gt=0)


@app.get("/healthz")
def health_check():
    return {"status": "ok"}

@app.get("/predict")
def get_predict():
    return [{"area": a, "precio": float(model.predict([[a]])[0])} for a in range(70, 151, 10)]

@app.post("/predict")
def post_predict(data: AreaInput):
    return {"area": data.area, "precio": float(model.predict([[data.area]])[0])}