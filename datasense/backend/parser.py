import io
import pandas as pd

def parse_file(contents: bytes, filename: str) -> pd.DataFrame:
    """
    Parses file contents into a pandas DataFrame based on the file extension.
    Supports CSV, Excel (.xlsx, .xls), JSON, and XML.
    """
    if not filename or "." not in filename:
        raise ValueError("Filename with extension is required to determine format.")
        
    ext = filename.lower().split(".")[-1]
    
    try:
        if ext == "csv":
            return pd.read_csv(io.BytesIO(contents))
        elif ext in ["xlsx", "xls"]:
            return pd.read_excel(io.BytesIO(contents))
        elif ext == "json":
            return pd.read_json(io.BytesIO(contents))
        elif ext == "xml":
            return pd.read_xml(io.BytesIO(contents))
        else:
            raise ValueError(f"Unsupported file format: {ext}")
    except ValueError as e:
        if "Unsupported file format" in str(e):
            raise e
        raise ValueError(f"Failed to parse {ext} file. The file may be corrupted or malformed. Error: {str(e)}")
    except Exception as e:
        raise ValueError(f"Failed to parse {ext} file: {str(e)}")
