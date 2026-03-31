# DataSense 🚀

An end-to-end intelligent **Data Analysis Platform** engineered to provide comprehensive Exploratory Data Analysis (EDA), automated Machine Learning (AutoML), and context-aware AI insights natively in your browser!

---

## 🏗 System Architecture 

```mermaid
graph TD
    %% Core Entities
    classDef frontend fill:#3b82f6,stroke:#1e3a8a,stroke-width:2px,color:#fff;
    classDef backend fill:#10b981,stroke:#065f46,stroke-width:2px,color:#fff;
    classDef ai fill:#8b5cf6,stroke:#4c1d95,stroke-width:2px,color:#fff;
    classDef database fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff;

    subgraph User Browser [Frontend Layer]
        ReactUI[React UI Dashboard]:::frontend
        Upload[Drag & Drop Dropzone]:::frontend
        Charts[Recharts Visualization]:::frontend
        MLTarget[AutoML Control Panel]:::frontend
    end

    subgraph Application Core [FastAPI Service Layer]
        Router[API Router & Multipart parser]:::backend
        EDAEngine[DuckDB Parsing Engine]:::database
        FLAMLEngine[Microsoft FLAML AutoML]:::backend
        PDFExporter[WeasyPrint PDF Generator]:::backend
    end

    subgraph AI Network [LLM Integration]
        Gemini[Google Gemini 2.0 Flash]:::ai
    end

    %% Upload & Extraction Workflow
    Upload -- FormData --> Router
    Router -- Extract metadata --> EDAEngine
    EDAEngine -- Analytics cascade --> ReactUI
    EDAEngine -- Build structure --> Charts

    %% Intelligent AI Routing (Strict JSON)
    EDAEngine -- Send compressed dictionary --> Gemini
    Gemini -- Returns JSON schemas & Quick-Wins --> Router
    Router -- Stream insights natively --> ReactUI

    %% Machine Learning Ensemble Matrix
    MLTarget -- Define objective metric --> Router
    Router -- Isolate target boundaries --> FLAMLEngine
    FLAMLEngine -- Train XGBoost, LGBM, RF --> FLAMLEngine
    FLAMLEngine -- Output Top Models --> MLTarget
    
    %% Document Export
    Router -- Triggers execution --> PDFExporter
```

---

## ✨ Core Features
1. **Interactive EDA Engine:** Auto-generates distribution graphics, missing value cascades, and a dynamic mathematical correlation heatmap securely offline.
2. **Gemini 2.0 Integration:** Bypasses unstructured conversational chats. We pipe heavily compressed statistical shape dictionaries into Google's newest LLM to natively return strict JSON payload instructions (e.g. project metrics, mathematical skewness handling, or algorithm recommendations).
3. **FLAML AutoML Execution:** A totally self-contained machine learning ensemble loop. Simply pick a target column and watch DataSense automatically allocate task types (Classification vs Regression) to instantly train **LightGBM**, **XGBoost**, **Random Forests**, and **Extra Trees** iteratively against your data over a rigorous budget limit.
4. **PDF Report Exports:** Binds the current analytical findings into robust visual HTML templates, cleanly printing standardized algorithmic reports for stakeholder sharing.

## 🛠 Tech Stack
- **Frontend:** React, TailwindCSS, Recharts, Lucide Icons, Vite.
- **Backend Application:** FastAPI, Python 3.13, Pandas, Uvicorn worker threads.
- **Data Engineering:** DuckDB, Microsoft FLAML, Scikit-Learn.
- **Artificial Intelligence:** Google Generative AI Python SDK (`gemini-2.0-flash`), `python-dotenv`.
