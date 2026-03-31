from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, JSONResponse
from dotenv import load_dotenv
import pandas as pd
import traceback

from parser import parse_file
from eda import get_key_insights, run_full_eda
from ai_insights import get_ai_insights
from pdf_export import export_pdf
from ml import run_automl

load_dotenv()

app = FastAPI(title="DataSense EDA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        
        sample_df = df.head(10).fillna("")
        
        return JSONResponse(content={
            "filename": file.filename,
            "shape": {"rows": len(df), "columns": len(df.columns)},
            "dtypes": df.dtypes.astype(str).to_dict(),
            "columns": df.columns.tolist(),
            "sample": sample_df.to_dict(orient='records')
        })
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="An unexpected error occurred while processing the file.")

@app.post("/eda")
async def get_eda(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        insights = get_key_insights(df)
        return JSONResponse(content=insights)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to run EDA insights.")

@app.post("/ai")
async def get_ai_response(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        insights = get_key_insights(df)
        ai_response_dict = get_ai_insights(insights)
        
        if "error" in ai_response_dict:
            raise HTTPException(status_code=503, detail=ai_response_dict["error"])
            
        return ai_response_dict
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to generate AI insights.")

@app.post("/summary")
async def get_summary_response(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        insights = get_key_insights(df)
        ai_response_dict = get_ai_insights(insights)
        
        if "error" in ai_response_dict:
            raise HTTPException(status_code=503, detail=ai_response_dict["error"])
            
        return {
            "summary": ai_response_dict.get("summary", ""),
            "skewness_notes": ai_response_dict.get("skewness_notes", ""),
            "normalization_needed": ai_response_dict.get("normalization_needed", False),
            "normalization_reason": ai_response_dict.get("normalization_reason", "")
        }
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to generate AI summary.")

@app.post("/project-ideas")
async def get_project_ideas_response(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        insights = get_key_insights(df)
        ai_response_dict = get_ai_insights(insights)
        
        if "error" in ai_response_dict:
            raise HTTPException(status_code=503, detail=ai_response_dict["error"])
            
        return ai_response_dict.get("project_ideas", [])
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to generate AI project ideas.")

def generate_report_task(df: pd.DataFrame):
    try:
        run_full_eda(df)
    except Exception as e:
        traceback.print_exc()

@app.post("/full-report")
async def generate_full_report(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        background_tasks.add_task(generate_report_task, df)
        return {"status": "generating"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to initiate full report generation.")

@app.get("/download-pdf")
async def download_pdf_report():
    try:
        pdf_bytes = export_pdf()
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=DataSense_EDA_Report.pdf"
            }
        )
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to export PDF.")

@app.post("/ml/columns")
async def get_ml_columns(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        cols = df.columns.tolist()
        suggested = []
        target_hints = ['target', 'label', 'class', 'output', 'result', 'price', 'salary', 'churn', 'survived']
        column_info = {}
        for c in cols:
            nunique = df[c].nunique()
            dtype = str(df[c].dtype)
            column_info[c] = {"dtype": dtype, "unique_values": int(nunique)}
            c_lower = str(c).lower()
            if any(hint in c_lower for hint in target_hints) or nunique < 20:
                suggested.append(c)
        return {
            "columns": cols,
            "suggested_targets": suggested,
            "column_info": column_info
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ml/run")
async def run_ml_comparison(file: UploadFile = File(...), target_column: str = Form(...)):
    try:
        contents = await file.read()
        df = parse_file(contents, file.filename)
        results = run_automl(df, target_column)
        return results
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="AutoML failed to train on this dataset.")