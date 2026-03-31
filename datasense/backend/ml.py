import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, f1_score, r2_score, root_mean_squared_error
from flaml import AutoML
import warnings
warnings.filterwarnings("ignore")

def run_automl(df: pd.DataFrame, target_column: str) -> dict:
    if target_column not in df.columns:
        raise ValueError(f"Target column '{target_column}' not found in dataset.")
        
    df = df.dropna(subset=[target_column])
    
    # Auto-detect task type
    unique_vals = df[target_column].nunique()
    target_dtype = str(df[target_column].dtype).lower()
    
    if unique_vals < 20 or 'object' in target_dtype or 'bool' in target_dtype or 'string' in target_dtype:
        task_type = 'classification'
    else:
        task_type = 'regression'
        
    X = df.drop(columns=[target_column])
    y = df[target_column]
    
    # Drop rows where everything in X is NaN
    valid_idx = X.dropna(how='all').index
    X = X.loc[valid_idx]
    y = y.loc[valid_idx]
    
    # Preprocessing
    cols_to_drop = []
    for col in X.columns:
        col_dtype = str(X[col].dtype).lower()
        if 'object' in col_dtype or 'string' in col_dtype or 'category' in col_dtype or 'bool' in col_dtype:
            try:
                le = LabelEncoder()
                X[col] = le.fit_transform(X[col].astype(str).fillna("Unknown"))
            except Exception:
                cols_to_drop.append(col)
        elif not pd.api.types.is_numeric_dtype(X[col]):
            cols_to_drop.append(col)
            
    X = X.drop(columns=cols_to_drop)
    
    if X.empty:
        raise ValueError("No valid features remain after preprocessing to train ML models.")
        
    total_rows = len(X)
    if total_rows > 10000:
        sampled_indices = X.sample(n=10000, random_state=42).index
        X = X.loc[sampled_indices]
        y = y.loc[sampled_indices]
        
    n_classes = None
    if task_type == 'classification':
        le_y = LabelEncoder()
        y = pd.Series(le_y.fit_transform(y.astype(str)))
        n_classes = len(np.unique(y))
    else:
        y = pd.Series(y)
        
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    if task_type == 'classification':
        estimator_list = ["lgbm", "xgboost", "rf", "extra_tree", "lrl1"]
    else:
        estimator_list = ["lgbm", "xgboost", "rf", "extra_tree"]
        
    automl = AutoML()
    settings = {
        "time_budget": 45,
        "task": task_type,
        "estimator_list": estimator_list,
        "eval_method": "cv",
        "n_splits": 5,
        "verbose": 0,
        "seed": 42
    }
    
    automl.fit(X_train, y_train, **settings)
    
    models_evaluated = []
    
    for est_name, config in automl.best_config_per_estimator.items():
        try:
            # Retrain quickly using the best config via max_iter=1 to test natively
            est_automl = AutoML()
            est_automl.fit(X_train, y_train, task=task_type, estimator_list=[est_name], 
                           starting_points={est_name: config}, max_iter=1, verbose=0, seed=42)
                           
            y_pred = est_automl.predict(X_test)
            
            if task_type == 'classification':
                score = accuracy_score(y_test, y_pred)
                sec_score = f1_score(y_test, y_pred, average='weighted')
                sec_metric = "f1"
            else:
                score = r2_score(y_test, y_pred)
                sec_score = root_mean_squared_error(y_test, y_pred)
                sec_metric = "rmse"
                
            models_evaluated.append({
                "name": est_name.upper(),
                "score": float(score),
                "secondary_score": float(sec_score),
                "secondary_metric": sec_metric
            })
        except Exception as e:
            print(f"Failed to evaluate {est_name}: {e}")
            continue
            
    # Sort descending by primary score
    models_evaluated.sort(key=lambda x: x["score"], reverse=True)
    
    if not models_evaluated:
        raise ValueError("Failed to evaluate any ML models on this dataset.")
        
    best_model = models_evaluated[0]
    
    return {
        "task_type": task_type,
        "best_model": best_model["name"],
        "best_score": best_model["score"],
        "metric": "accuracy" if task_type == "classification" else "r2",
        "models": models_evaluated,
        "dataset_info": {
            "rows_used": len(X),
            "total_rows": total_rows,
            "target_column": target_column,
            "n_classes": n_classes
        }
    }
