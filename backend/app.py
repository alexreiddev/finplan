"""Financial Planner Flask Application."""

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import os
from dotenv import load_dotenv
from routes.api import api

# Load environment variables
load_dotenv()

app = Flask(__name__, static_folder='../frontend/build', static_url_path='')

# Enable CORS
CORS(app)

# Register blueprints
app.register_blueprint(api)


@app.route('/')
def serve():
    """Serve the React frontend."""
    if os.path.exists('../frontend/build/index.html'):
        return send_from_directory('../frontend/build', 'index.html')
    return jsonify({'message': 'Financial Planner API. Frontend build not found.'}), 200


@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors."""
    return jsonify({'error': 'Not found'}), 404


@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors."""
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    debug = os.getenv('FLASK_ENV', 'production') == 'development'
    port = int(os.getenv('FLASK_PORT', 5000))
    app.run(debug=debug, host='0.0.0.0', port=port)
