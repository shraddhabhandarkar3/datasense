import duckdb
import pandas as pd
from ydata_profiling import ProfileReport
import json
import itertools
import math

def get_key_insights(df: pd.DataFrame) -> dict:
    """
    Computes key statistical insights from a pandas DataFrame using DuckDB.
    """
    conn = duckdb.connect(database=':memory:')
    conn.register('df_view', df)
    
    insights = {}
    
    # 1. Shape
    row_count = len(df)
    col_count = len(df.columns)
    insights["shape"] = {"rows": row_count, "columns": col_count}
    
    # 2. Column names and their dtypes
    dtypes_dict = df.dtypes.astype(str).to_dict()
    insights["dtypes"] = dtypes_dict
    
    # 3. Missing value percentage per column (only > 0)
    missing_counts = df.isnull().sum()
    missing_pct = (missing_counts / row_count) * 100
    missing_dict = missing_pct[missing_pct > 0].to_dict()
    insights["missing_percentages"] = missing_dict
    
    # 4. Duplicate row count
    # Fallback to pandas if simple DISTINCT query isn't enough for nested types
    try:
        distinct_query = "SELECT COUNT(*) FROM (SELECT DISTINCT * FROM df_view)"
        distinct_count = conn.execute(distinct_query).fetchone()[0]
        duplicates = row_count - distinct_count
    except Exception:
        duplicates = len(df) - len(df.drop_duplicates())
    insights["duplicate_row_count"] = duplicates
    
    # Identify numeric and categorical columns
    numeric_cols = df.select_dtypes(include=['number', 'datetime']).columns.tolist() # Duckdb percentile might work on numeric/time, but limit to numbers
    numeric_cols = [c for c in numeric_cols if pd.api.types.is_numeric_dtype(df[c])]
    categorical_cols = [c for c in df.columns if c not in numeric_cols]
    
    # 5. Numeric Stats & 8. Histograms
    numeric_stats = {}
    histogram_data = {}
    for col in numeric_cols:
        col_safe = f'"{col}"'
        query = f"""
            SELECT 
                AVG({col_safe}::DOUBLE) as mean,
                MIN({col_safe}::DOUBLE) as min,
                MAX({col_safe}::DOUBLE) as max,
                PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY {col_safe}::DOUBLE) as median,
                STDDEV({col_safe}::DOUBLE) as std
            FROM df_view
            WHERE {col_safe} IS NOT NULL
        """
        try:
            res = conn.execute(query).fetchone()
            if res and res[0] is not None:
                stats = {
                    "mean": res[0],
                    "min": res[1],
                    "max": res[2],
                    "median": res[3],
                    "std": res[4]
                }
                # replace nan/inf with none for JSON compatibility
                for k, v in stats.items():
                    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
                        stats[k] = None
                        
                numeric_stats[col] = stats
                
                # Histogram (10 buckets)
                min_val = stats["min"]
                max_val = stats["max"]
                if min_val is not None and max_val is not None:
                    if min_val != max_val:
                        bucket_width = (max_val - min_val) / 10
                        if bucket_width == 0:
                            bucket_width = 1
                        hist_query = f"""
                            SELECT 
                                FLOOR(({col_safe}::DOUBLE - {min_val}) / {bucket_width}) as bucket,
                                COUNT(*) as count
                            FROM df_view
                            WHERE {col_safe} IS NOT NULL
                            GROUP BY bucket
                            ORDER BY bucket
                        """
                        hist_res = conn.execute(hist_query).fetchall()
                        buckets = {}
                        for r in hist_res:
                            b_idx = min(int(r[0]), 9) if r[0] is not None else 0
                            buckets[b_idx] = buckets.get(b_idx, 0) + r[1]
                        
                        formatted_buckets = []
                        for i in range(10):
                            b_start = min_val + (i * bucket_width)
                            b_end = min_val + ((i + 1) * bucket_width)
                            formatted_buckets.append({
                                "range": f"[{b_start:.2f}, {b_end:.2f})",
                                "count": buckets.get(i, 0)
                            })
                        histogram_data[col] = formatted_buckets
                    else:
                        histogram_data[col] = [{"range": f"[{min_val}, {max_val}]", "count": row_count}]
        except Exception as e:
            # Skip col on failure
            pass

    insights["numeric_statistics"] = numeric_stats
    insights["histograms"] = histogram_data
    
    # 6. Categorical columns top 5
    categorical_stats = {}
    for col in categorical_cols:
        col_safe = f'"{col}"'
        query = f"""
            SELECT {col_safe}::VARCHAR, COUNT(*) as c
            FROM df_view
            WHERE {col_safe} IS NOT NULL
            GROUP BY {col_safe}::VARCHAR
            ORDER BY c DESC
            LIMIT 5
        """
        try:
            res = conn.execute(query).fetchall()
            if res:
                top_values = {str(r[0]): r[1] for r in res}
                categorical_stats[col] = top_values
        except Exception:
            pass
            
    insights["top_categorical_values"] = categorical_stats
    
    # 7. Top 5 correlation pairs
    pair_corrs = []
    if len(numeric_cols) > 1:
        pairs = list(itertools.combinations(numeric_cols, 2))
        # Batch correlation queries to prevent query too large
        # we can do it 10 at a time or loop since duckdb is fast
        for c1, c2 in pairs:
            c1_safe = f'"{c1}"'
            c2_safe = f'"{c2}"'
            try:
                corr_res = conn.execute(f"SELECT CORR({c1_safe}::DOUBLE, {c2_safe}::DOUBLE) FROM df_view").fetchone()[0]
                if corr_res is not None and not math.isnan(corr_res):
                    pair_corrs.append({"pair": (c1, c2), "correlation": corr_res})
            except Exception:
                pass
                
        pair_corrs.sort(key=lambda x: abs(x["correlation"]), reverse=True)
        insights["top_correlations"] = pair_corrs[:5]
    else:
        insights["top_correlations"] = []
        
    return insights

def run_full_eda(df: pd.DataFrame) -> str:
    """
    Runs ydata-profiling on the DataFrame and returns the HTML report as a string.
    Saves the output to 'report.html'.
    Uses minimal=True if rows > 50000.
    Samples to 100k rows for extreme datasets to prevent RAM crashes.
    """
    profile_df = df
    if len(df) > 100000:
        profile_df = df.sample(n=100000, random_state=42)
        
    is_minimal = len(profile_df) > 50000
    profile = ProfileReport(profile_df, title="DataSense EDA Report", minimal=is_minimal)
    html_report = profile.to_html()
    
    with open("report.html", "w", encoding="utf-8") as f:
        f.write(html_report)
        
    return html_report
