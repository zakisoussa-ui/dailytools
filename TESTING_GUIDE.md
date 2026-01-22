# Backend Testing Guide for DailyTools

## Prerequisites
1. Install Python 3.11+ from python.org or Microsoft Store
2. Verify installation: `python --version` or `py --version`

## Setup Instructions

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the Flask Server
```bash
python app.py
```

The server should start on `http://localhost:5000`

## Testing the PDF to Word Conversion

### 1. Basic Functionality Test
Create a simple test PDF file for testing:
```bash
# Create a simple test PDF (you can use any PDF file)
# For testing, you can download a sample PDF or create one
```

### 2. Test the Endpoint with curl
```bash
# Test with a valid PDF file
curl -X POST -F "file=@/path/to/your/test.pdf" http://localhost:5000/convert/pdf-to-word

# Expected response format:
{
  "download_url": "http://localhost:5000/download/converted_filename.docx",
  "filename": "converted_filename.docx"
}
```

### 3. Test Error Handling

#### Invalid File Type:
```bash
curl -X POST -F "file=@/path/to/textfile.txt" http://localhost:5000/convert/pdf-to-word
# Should return: {"error": "Invalid file type. Only PDF files are allowed."}
```

#### No File Uploaded:
```bash
curl -X POST http://localhost:5000/convert/pdf-to-word
# Should return: {"error": "No file uploaded"}
```

#### File Too Large (if you have a large file):
```bash
curl -X POST -F "file=@/path/to/large_file.pdf" http://localhost:5000/convert/pdf-to-word
# Should return: {"error": "File size exceeds 10MB limit"}
```

### 4. Test File Download
After successful conversion:
```bash
curl -O http://localhost:5000/download/converted_filename.docx
```

## Frontend-Backend Integration Test

### 1. Open PDF to Word Page
- Navigate to `tools/pdf/pdf-to-word.html`
- Select a PDF file
- Click "تحويل إلى Word"
- Verify the conversion process and download link

### 2. Check Browser Console
- Open Developer Tools (F12)
- Check for any JavaScript errors
- Verify network requests to the backend

## Expected Behavior

### Success Case:
1. File upload starts
2. Loading indicator shows
3. Backend processes the PDF
4. Success message appears
5. Download button becomes available
6. Clicking download retrieves the DOCX file

### Error Cases:
1. Invalid file type → Error message in Arabic
2. File too large → Size limit error
3. Network issues → Connection error
4. Backend errors → Generic error message

## Troubleshooting

### Common Issues:

1. **Module not found errors:**
   ```bash
   pip install flask flask-cors pdf2docx
   ```

2. **Port already in use:**
   ```bash
   # Kill process on port 5000
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

3. **CORS errors in browser:**
   - Ensure Flask-CORS is installed
   - Check browser console for CORS policy errors

4. **PDF conversion fails:**
   - Ensure pdf2docx is installed correctly
   - Check if the PDF file is corrupted
   - Verify file permissions in uploads/ and outputs/ folders

## Performance Testing

### Response Time:
- Small PDF (< 1MB): Should convert in < 10 seconds
- Medium PDF (1-5MB): Should convert in < 30 seconds
- Large PDF (5-10MB): Should convert in < 60 seconds

### Memory Usage:
- Monitor system resources during conversion
- Ensure server doesn't crash with large files

## Security Testing

### File Upload Security:
- Test with malicious file extensions (.exe, .php, etc.)
- Verify file type validation works
- Check that files are properly stored in uploads/ folder
- Ensure outputs/ folder only contains generated files

## Cleanup
After testing:
```bash
# Remove test files
rm -rf uploads/*
rm -rf outputs/*
```

## Next Steps
Once backend testing is complete and working:
1. Update frontend to handle all error cases
2. Add progress indicators for long conversions
3. Implement file cleanup (automatic deletion after download)
4. Add rate limiting for production use
