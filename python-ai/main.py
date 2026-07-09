from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
import random
import time

app = FastAPI(title="AI Camera Module API", description="Microservice for handling Computer Vision tasks")

@app.get("/")
def read_root():
    return {"message": "AI Camera Module is running"}

@app.post("/analyze-frame")
async def analyze_frame(file: UploadFile = File(...)):
    """
    Endpoint to process an uploaded camera frame.
    Simulates ML models for:
    - Vehicle Detection
    - Lane Detection
    - Number Plate Detection
    - Helmet Detection
    - Red Light Violation Detection
    """
    # Simulate processing delay
    time.sleep(0.5)

    # Mock predictions
    vehicle_count = random.randint(0, 50)
    density = "Low"
    if vehicle_count > 15: density = "Medium"
    if vehicle_count > 30: density = "High"
    if vehicle_count > 40: density = "Severe"

    violations = []
    
    # 20% chance of detecting a red light violation
    if random.random() < 0.2:
        violations.append({
            "type": "Red_Light_Violation",
            "number_plate": f"ABC-{random.randint(1000,9999)}",
            "confidence": round(random.uniform(0.8, 0.99), 2)
        })

    # 15% chance of detecting a helmet violation
    if random.random() < 0.15:
        violations.append({
            "type": "No_Helmet",
            "number_plate": f"XYZ-{random.randint(1000,9999)}",
            "confidence": round(random.uniform(0.8, 0.99), 2)
        })

    return JSONResponse(content={
        "filename": file.filename,
        "timestamp": time.time(),
        "analysis": {
            "vehicle_count": vehicle_count,
            "density_level": density,
            "lane_discipline_score": round(random.uniform(0.6, 1.0), 2)
        },
        "violations": violations
    })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
