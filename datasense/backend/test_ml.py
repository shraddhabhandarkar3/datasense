import pandas as pd
from ml import run_automl
import traceback

print("Testing Classification...")
df_cls = pd.DataFrame({
    'feature1': range(200),
    'feature2': [x * 0.5 for x in range(200)],
    'target': [x % 2 for x in range(200)]
})

try:
    res = run_automl(df_cls, 'target')
    print("Success:", res['best_model'])
except Exception as e:
    traceback.print_exc()

print("Testing Regression...")
df_reg = pd.DataFrame({
    'feature1': range(200),
    'feature2': [x * 0.5 for x in range(200)],
    'target': [x * 1.5 for x in range(200)]
})

try:
    res = run_automl(df_reg, 'target')
    print("Success:", res['best_model'])
except Exception as e:
    traceback.print_exc()

