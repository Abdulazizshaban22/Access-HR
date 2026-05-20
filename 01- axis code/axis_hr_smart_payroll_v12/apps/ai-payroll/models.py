import os, joblib, pathlib
MODEL_DIR = os.getenv("MODEL_DIR","/app/models")
pathlib.Path(MODEL_DIR).mkdir(parents=True, exist_ok=True)

def save(obj, name):
    joblib.dump(obj, f"{MODEL_DIR}/{name}.bin")

def load(name):
    return joblib.load(f"{MODEL_DIR}/{name}.bin")
