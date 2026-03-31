import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

def condense_insights(insights: dict) -> str:
    """
    Condenses the insights dictionary to a smaller string representation 
    to avoid blowing up the context window for the LLM.
    """
    condensed = {
        "shape": insights.get("shape"),
        "dtypes": {k: str(v) for k, v in insights.get("dtypes", {}).items()},
        "missing_percentages": insights.get("missing_percentages"),
        "duplicate_row_count": insights.get("duplicate_row_count"),
        "top_correlations": insights.get("top_correlations")
    }
    
    if "numeric_statistics" in insights:
        condensed["numeric_summary"] = {
            col: {k: v for k, v in stats.items() if k in ["mean", "min", "max", "std"]}
            for col, stats in insights["numeric_statistics"].items()
        }
        
    if "top_categorical_values" in insights:
        # Just send top 3 categorical components to save space 
        condensed["categorical_summary"] = {
            col: [{k: v} for k, v in list(val_counts.items())[:3]]
            for col, val_counts in insights["top_categorical_values"].items()
        }
    
    return json.dumps(condensed, indent=2)

def get_ai_insights(insights: dict) -> dict:
    """
    Calls Google Gemini to analyze the dataset insights dynamically and return strict structural parameters.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {"error": "GEMINI_API_KEY not found in environment variables."}
        
    client = genai.Client(api_key=api_key)
    
    dataset_summary = condense_insights(insights)
    
    user_prompt = f"""
Here is the dataset summary:
{dataset_summary}

Analyze this dataset and respond ONLY in the following JSON format with no extra text, no markdown code blocks, no backticks, just pure raw JSON: 
{{ 
  "summary": "2-3 sentence plain English summary of what this dataset contains and what patterns stand out", 
  "skewness_notes": "plain English explanation of which columns are skewed and what that means for the student", 
  "normalization_needed": true, 
  "normalization_reason": "plain English explanation of whether normalization is needed and why", 
  "project_ideas": [ 
    {{ "title": "idea title", "description": "one sentence description", "target_column": "column name from the dataset", "task_type": "classification or regression or clustering", "difficulty": "beginner or intermediate" }} 
  ], 
  "recommended_models": [ 
    {{ "name": "model name", "reason": "one sentence reason why it fits this dataset" }} 
  ], 
  "preprocessing_steps": ["step 1", "step 2"], 
  "quick_win": "the single easiest analysis the student can do right now" 
}} 

Provide exactly 3-5 project ideas and exactly 3 recommended models.
"""

    error_log = ""
    def call_ai(prompt: str) -> dict:
        nonlocal error_log
        try:
            response = client.models.generate_content(
                model="gemini-2.0-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction="You are DataSense, an intelligent data analysis assistant built to help students understand their datasets. You are NOT a generic AI assistant. Never say you are Gemini or mention Google. Always respond as DataSense.",
                    response_mime_type="application/json",
                    temperature=0.7
                )
            )
            text = response.text
            start_idx = text.find('{')
            end_idx = text.rfind('}')
            if start_idx != -1 and end_idx != -1:
                text = text[start_idx:end_idx+1]
            return json.loads(text)
        except Exception as e:
            print(f"AI Generation Error: {str(e)}")
            error_log = str(e)
            return None

    parsed_result = call_ai(user_prompt)
    
    if parsed_result is None:
        # Fallback single retry sequence enforcing formatting
        retry_prompt = user_prompt + "\n\nWARNING: Your previous response was invalid JSON. Return ONLY raw valid JSON this time, completely devoid of any markdown syntax or introductory text."
        parsed_result = call_ai(retry_prompt)
        
    if parsed_result is None:
        return {"error": f"API Error: {error_log}"}
        
    return parsed_result
