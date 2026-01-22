from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from pdf2docx import Converter
import os
import uuid
import random

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/')
def index():
    return send_file('index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    if filename.endswith(('.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.woff', '.woff2', '.ttf', '.eot')):
        try:
            return send_file(filename)
        except FileNotFoundError:
            return jsonify({'error': 'File not found'}), 404
    return jsonify({'error': 'File not found'}), 404

UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'outputs'

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

if not os.path.exists(OUTPUT_FOLDER):
    os.makedirs(OUTPUT_FOLDER)

@app.route('/pdf-to-word', methods=['POST'])
def pdf_to_word():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'File must be a PDF'}), 400

    # Generate unique filename
    unique_id = str(uuid.uuid4())
    pdf_path = os.path.join(UPLOAD_FOLDER, f'{unique_id}.pdf')
    docx_path = os.path.join(OUTPUT_FOLDER, f'{unique_id}.docx')

    try:
        # Save uploaded PDF
        file.save(pdf_path)

        # Convert PDF to DOCX
        cv = Converter(pdf_path)
        cv.convert(docx_path, start=0, end=None)
        cv.close()

        # Return download URL
        download_url = f'/download/{unique_id}.docx'
        filename = f'{os.path.splitext(file.filename)[0]}.docx'

        return jsonify({
            'download_url': download_url,
            'filename': filename
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/download/<filename>', methods=['GET'])
def download_file(filename):
    file_path = os.path.join(OUTPUT_FOLDER, filename)
    if os.path.exists(file_path):
        return send_file(file_path, as_attachment=True)
    else:
        return jsonify({'error': 'File not found'}), 404

# API Endpoints for Tools
@app.route('/api/calculator', methods=['POST'])
def calculator_api():
    data = request.get_json()
    try:
        expression = data.get('expression', '')
        result = eval(expression)
        return jsonify({'result': result})
    except:
        return jsonify({'error': 'Invalid expression'}), 400

@app.route('/api/currency-rates', methods=['GET'])
def currency_rates_api():
    # Mock currency rates (in real app, fetch from API)
    rates = {
        'USD': 1.0,
        'EUR': 0.85,
        'GBP': 0.73,
        'JPY': 110.0,
        'SAR': 3.75,
        'EGP': 15.7
    }
    return jsonify(rates)

@app.route('/api/qr-generate', methods=['POST'])
def qr_generate_api():
    data = request.get_json()
    text = data.get('text', '')
    if not text:
        return jsonify({'error': 'Text required'}), 400

    # Generate QR code (simplified - in real app use qrcode library)
    qr_data = f"QR:{text}"  # Mock QR data
    return jsonify({'qr_data': qr_data})

@app.route('/api/password-generate', methods=['POST'])
def password_generate_api():
    data = request.get_json()
    length = data.get('length', 12)
    include_upper = data.get('upper', True)
    include_lower = data.get('lower', True)
    include_numbers = data.get('numbers', True)
    include_symbols = data.get('symbols', True)

    chars = ''
    if include_lower: chars += 'abcdefghijklmnopqrstuvwxyz'
    if include_upper: chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if include_numbers: chars += '0123456789'
    if include_symbols: chars += '!@#$%^&*()_+-=[]{}|;:,.<>?'

    if not chars:
        return jsonify({'error': 'At least one character type required'}), 400

    password = ''.join(random.choice(chars) for _ in range(length))
    return jsonify({'password': password})

@app.route('/api/word-count', methods=['POST'])
def word_count_api():
    data = request.get_json()
    text = data.get('text', '')
    words = len(text.split())
    characters = len(text)
    characters_no_spaces = len(text.replace(' ', ''))
    return jsonify({
        'words': words,
        'characters': characters,
        'characters_no_spaces': characters_no_spaces
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
