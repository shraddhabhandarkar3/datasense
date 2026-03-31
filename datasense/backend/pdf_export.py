from weasyprint import HTML
import os

def export_pdf() -> bytes:
    """
    Reads the generated report.html and converts it to PDF bytes using WeasyPrint.
    """
    if not os.path.exists("report.html"):
        raise FileNotFoundError("report.html not found. Please run full EDA first.")
        
    pdf_bytes = HTML("report.html").write_pdf()
    return pdf_bytes
