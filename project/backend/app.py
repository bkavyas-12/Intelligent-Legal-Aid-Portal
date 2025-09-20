"""
Legal Aid Portal Backend Application
A Flask-based backend API for the Legal Aid Portal application.
"""

import os
import re
import hashlib
from datetime import datetime, timedelta
from functools import wraps
from difflib import SequenceMatcher

from flask import Flask, request, jsonify, session
from flask_cors import CORS
from flask_mail import Mail, Message
from pymongo import MongoClient, TEXT
from werkzeug.security import generate_password_hash, check_password_hash
from bson import ObjectId
import logging
import json

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# CORS configuration
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://localhost:3000"])

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'legal-aid-portal-secret-key-2024')
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(days=7)

# Email configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = os.environ.get('MAIL_USERNAME', 'legalaidportal@gmail.com')
app.config['MAIL_PASSWORD'] = os.environ.get('MAIL_PASSWORD', 'demo-password')
app.config['MAIL_DEFAULT_SENDER'] = 'legalaidportal@gmail.com'

# Initialize extensions
mail = Mail(app)

# MongoDB connection
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/legal_aid_portal')
try:
    client = MongoClient(MONGO_URI)
    db = client.legal_aid_portal
    
    # Test connection
    client.admin.command('ping')
    logger.info("Connected to MongoDB successfully")
    
    # Create indexes
    db.users.create_index("email", unique=True)
    db.cases.create_index([("title", TEXT), ("description", TEXT)])
    db.legal_sections.create_index([("title", TEXT), ("description", TEXT)])
    
except Exception as e:
    logger.error(f"MongoDB connection failed: {e}")
    db = None

# Collections
users_collection = db.users if db else None
cases_collection = db.cases if db else None
legal_sections_collection = db.legal_sections if db else None

def init_legal_database():
    """Initialize legal reference database"""
    if not legal_sections_collection:
        return
    
    # Check if already initialized
    if legal_sections_collection.count_documents({}) > 0:
        return
    
    # Sample legal sections (IPC sections)
    legal_sections = [
        {
            "section": "Section 302",
            "title": "Punishment for Murder",
            "description": "Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.",
            "category": "criminal",
            "act": "Indian Penal Code"
        },
        {
            "section": "Section 420",
            "title": "Cheating and dishonestly inducing delivery of property",
            "description": "Whoever cheats and thereby dishonestly induces the person deceived to deliver any property.",
            "category": "criminal",
            "act": "Indian Penal Code"
        },
        {
            "section": "Section 498A",
            "title": "Husband or relative of husband subjecting woman to cruelty",
            "description": "Whoever, being the husband or the relative of the husband of a woman, subjects such woman to cruelty.",
            "category": "domestic",
            "act": "Indian Penal Code"
        }
    ]
    
    # Sample solved cases
    sample_cases = [
        {
            "title": "Domestic Violence Case Resolution",
            "description": "A case involving domestic violence where the victim sought protection under the Domestic Violence Act.",
            "category": "domestic",
            "status": "resolved",
            "outcome": "Protection order granted, counseling ordered",
            "applicable_sections": ["Section 498A IPC", "Domestic Violence Act"],
            "created_at": datetime.utcnow() - timedelta(days=30),
            "resolved_at": datetime.utcnow() - timedelta(days=10)
        },
        {
            "title": "Property Dispute Settlement",
            "description": "Dispute over ancestral property resolved through mediation and legal intervention.",
            "category": "property",
            "status": "resolved",
            "outcome": "Amicable settlement reached, property divided",
            "applicable_sections": ["Hindu Succession Act", "Registration Act"],
            "created_at": datetime.utcnow() - timedelta(days=60),
            "resolved_at": datetime.utcnow() - timedelta(days=20)
        }
    ]
    
    try:
        legal_sections_collection.insert_many(legal_sections)
        cases_collection.insert_many(sample_cases)
        logger.info("Legal database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize legal database: {e}")

# Initialize legal database on startup
init_legal_database()

def login_required(f):
    """Decorator to require login for protected routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def send_email(to_email, subject, content, **template_vars):
    """Send email using Flask-Mail with proper error handling"""
    try:
        msg = Message(
            subject=subject,
            recipients=[to_email],
            sender=app.config['MAIL_DEFAULT_SENDER']
        )
        msg.html = content
        
        # For demo purposes, log the email instead of sending
        logger.info(f"Email sent to {to_email}: {subject}")
        # Uncomment the following line to actually send emails:
        # mail.send(msg)
        
        return True
    except Exception as e:
        logger.error(f"Email sending failed: {e}")
        return False

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength"""
    if len(password) < 6:
        return False, "Password must be at least 6 characters long"
    return True, "Password is valid"

def validate_legal_case(case_data):
    """Validate if the case has legal merit"""
    description = case_data.get('description', '').lower()
    category = case_data.get('category', '')
    
    # Basic validation rules
    legal_keywords = [
        'fraud', 'theft', 'assault', 'harassment', 'dispute', 'contract', 
        'property', 'divorce', 'custody', 'inheritance', 'defamation',
        'violence', 'cheating', 'breach', 'negligence', 'damages'
    ]
    
    has_legal_terms = any(keyword in description for keyword in legal_keywords)
    
    if not has_legal_terms and len(description) < 50:
        return False, "Please provide more detailed legal information", []
    
    # Find applicable sections based on keywords
    applicable_sections = []
    if 'murder' in description or 'kill' in description:
        applicable_sections.append("Section 302 IPC - Murder")
    if 'cheat' in description or 'fraud' in description:
        applicable_sections.append("Section 420 IPC - Cheating")
    if 'domestic' in description or 'violence' in description:
        applicable_sections.append("Section 498A IPC - Domestic Violence")
    
    if not applicable_sections:
        applicable_sections = ["General Legal Provisions"]
    
    return True, "Case has legal merit", applicable_sections

def find_similar_cases(case_data, limit=5):
    """Find similar cases"""
    try:
        description = case_data.get('description', '').lower()
        category = case_data.get('category', '')
        
        # Search for similar cases in database
        similar_cases = list(cases_collection.find({
            "category": category,
            "status": {"$in": ["resolved", "closed"]}
        }).limit(limit))
        
        # Add similarity scores
        for case in similar_cases:
            similarity = SequenceMatcher(
                None, 
                description, 
                case.get('description', '').lower()
            ).ratio()
            case['similarity'] = round(similarity * 100, 1)
            case['_id'] = str(case['_id'])
        
        # Sort by similarity
        similar_cases.sort(key=lambda x: x.get('similarity', 0), reverse=True)
        
        return similar_cases
    except Exception as e:
        logger.error(f"Error finding similar cases: {e}")
        return []

@app.route('/api/register', methods=['POST'])
def register():
    """User registration endpoint"""
    try:
        data = request.get_json()
        
        # Validate input
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not all([name, email, password]):
            return jsonify({'error': 'All fields are required'}), 400
        
        if not validate_email(email):
            return jsonify({'error': 'Invalid email format'}), 400
        
        is_valid_pwd, pwd_msg = validate_password(password)
        if not is_valid_pwd:
            return jsonify({'error': pwd_msg}), 400
        
        # Check if user already exists
        if users_collection and users_collection.find_one({'email': email}):
            return jsonify({'error': 'Email already registered'}), 400
        
        # Create user
        user_data = {
            'name': name,
            'email': email,
            'password': generate_password_hash(password),
            'email_verified': True,  # Auto-verify for demo
            'created_at': datetime.utcnow(),
            'last_login': None,
            'is_active': True,
            'avatar': f"https://ui-avatars.com/api/?name={name.replace(' ', '+')}&background=2563eb&color=ffffff"
        }
        
        if users_collection:
            result = users_collection.insert_one(user_data)
            user_id = str(result.inserted_id)
        else:
            user_id = str(ObjectId())
        
        # Send welcome email
        welcome_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Welcome to Legal Aid Portal!</h2>
            <p>Hi {name},</p>
            <p>Welcome to Legal Aid Portal! Your account has been created successfully.</p>
            <p>You can now submit legal cases and get expert guidance from our AI-powered system.</p>
            <p>Best regards,<br>Legal Aid Portal Team</p>
        </div>
        """
        
        send_email(email, "Welcome to Legal Aid Portal!", welcome_content)
        
        # Create session
        session['user_id'] = user_id
        session['user_email'] = email
        session['user_name'] = name
        session.permanent = True
        
        return jsonify({
            'message': 'Registration successful',
            'user': {
                'id': user_id,
                'name': name,
                'email': email,
                'avatar': user_data['avatar']
            }
        }), 201
        
    except Exception as e:
        logger.error(f"Registration error: {e}")
        return jsonify({'error': 'Registration failed'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Find user
        user = None
        if users_collection:
            user = users_collection.find_one({'email': email})
        
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Check password
        if not check_password_hash(user['password'], password):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Update last login
        if users_collection:
            users_collection.update_one(
                {'_id': user['_id']},
                {'$set': {'last_login': datetime.utcnow()}}
            )
        
        # Send login notification
        login_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Login Notification</h2>
            <p>Hi {user['name']},</p>
            <p>Your account was accessed at {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}.</p>
            <p>If this wasn't you, please contact us immediately.</p>
            <p>Best regards,<br>Legal Aid Portal Team</p>
        </div>
        """
        
        send_email(email, "Login Notification - Legal Aid Portal", login_content)
        
        # Create session
        session['user_id'] = str(user['_id'])
        session['user_email'] = user['email']
        session['user_name'] = user['name']
        session.permanent = True
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': str(user['_id']),
                'name': user['name'],
                'email': user['email'],
                'avatar': user.get('avatar', f"https://ui-avatars.com/api/?name={user['name'].replace(' ', '+')}&background=2563eb&color=ffffff")
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({'error': 'Login failed'}), 500

@app.route('/api/logout', methods=['POST'])
@login_required
def logout():
    """User logout endpoint"""
    session.clear()
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/submit-case', methods=['POST'])
@login_required
def submit_case():
    """Submit a new legal case"""
    try:
        data = request.get_json()
        
        # Validate input
        required_fields = ['category', 'title', 'description', 'urgency', 'location']
        for field in required_fields:
            if not data.get(field, '').strip():
                return jsonify({'error': f'{field.title()} is required'}), 400
        
        # Validate legal merit
        is_legal, legal_msg, applicable_sections = validate_legal_case(data)
        if not is_legal:
            return jsonify({
                'error': f'Legal validation failed: {legal_msg}',
                'suggestion': 'Please provide more specific legal details or consult with a lawyer'
            }), 400
        
        # Create case
        case_data = {
            'user_id': ObjectId(session['user_id']) if ObjectId.is_valid(session['user_id']) else session['user_id'],
            'category': data['category'],
            'title': data['title'].strip(),
            'description': data['description'].strip(),
            'urgency': data['urgency'],
            'location': data['location'].strip(),
            'status': 'pending',
            'applicable_sections': applicable_sections,
            'legal_validation': {
                'is_valid': is_legal,
                'message': legal_msg,
                'validated_at': datetime.utcnow()
            },
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        
        case_id = str(ObjectId())
        if cases_collection:
            result = cases_collection.insert_one(case_data)
            case_id = str(result.inserted_id)
        
        # Find similar cases
        similar_cases = find_similar_cases(data)
        
        # Generate guidance
        guidance = {
            'case_type': data['category'].title(),
            'applicable_laws': applicable_sections,
            'similar_cases': similar_cases,
            'next_steps': [
                'Gather all relevant documents and evidence',
                'Consult with a qualified lawyer',
                'File appropriate legal documents if required',
                'Follow up on case progress regularly'
            ],
            'estimated_timeline': '2-4 weeks for initial review',
            'priority_level': data['urgency']
        }
        
        # Send confirmation email
        case_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">Case Analysis Complete</h2>
            <p>Hi {session['user_name']},</p>
            <p>Your case "<strong>{data['title']}</strong>" has been submitted and analyzed successfully.</p>
            <p><strong>Case ID:</strong> {case_id}</p>
            <p><strong>Category:</strong> {data['category'].title()}</p>
            <p><strong>Urgency:</strong> {data['urgency'].title()}</p>
            <p>You can view the detailed guidance and similar cases in your dashboard.</p>
            <p>Best regards,<br>Legal Aid Portal Team</p>
        </div>
        """
        
        send_email(session['user_email'], "Case Analysis Complete - Legal Aid Portal", case_content)
        
        return jsonify({
            'message': 'Case submitted successfully',
            'case_id': case_id,
            'guidance': guidance,
            'legal_validation': case_data['legal_validation']
        }), 201
        
    except Exception as e:
        logger.error(f"Case submission error: {e}")
        return jsonify({'error': 'Failed to submit case'}), 500

@app.route('/api/user-cases', methods=['GET'])
@login_required
def get_user_cases():
    """Get user's cases"""
    try:
        if not cases_collection:
            return jsonify({'cases': []}), 200
        
        user_id = session['user_id']
        query = {'user_id': ObjectId(user_id) if ObjectId.is_valid(user_id) else user_id}
        
        cases = list(cases_collection.find(query).sort('created_at', -1))
        
        # Convert ObjectId to string
        for case in cases:
            case['_id'] = str(case['_id'])
            if isinstance(case.get('user_id'), ObjectId):
                case['user_id'] = str(case['user_id'])
        
        return jsonify({'cases': cases}), 200
        
    except Exception as e:
        logger.error(f"Error fetching user cases: {e}")
        return jsonify({'cases': []}), 200

@app.route('/api/case/<case_id>', methods=['GET'])
@login_required
def get_case_details(case_id):
    """Get detailed case information"""
    try:
        if not cases_collection:
            return jsonify({'error': 'Case not found'}), 404
        
        user_id = session['user_id']
        query = {
            '_id': ObjectId(case_id),
            'user_id': ObjectId(user_id) if ObjectId.is_valid(user_id) else user_id
        }
        
        case = cases_collection.find_one(query)
        
        if not case:
            return jsonify({'error': 'Case not found'}), 404
        
        # Convert ObjectId to string
        case['_id'] = str(case['_id'])
        if isinstance(case.get('user_id'), ObjectId):
            case['user_id'] = str(case['user_id'])
        
        return jsonify({'case': case}), 200
        
    except Exception as e:
        logger.error(f"Error fetching case details: {e}")
        return jsonify({'error': 'Failed to fetch case details'}), 500

@app.route('/api/user/profile', methods=['GET'])
@login_required
def get_user_profile():
    """Get user profile"""
    try:
        if not users_collection:
            return jsonify({'error': 'User not found'}), 404
        
        user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        profile_data = {
            'id': str(user['_id']),
            'name': user['name'],
            'email': user['email'],
            'avatar': user.get('avatar', f"https://ui-avatars.com/api/?name={user['name'].replace(' ', '+')}&background=2563eb&color=ffffff"),
            'created_at': user['created_at'],
            'last_login': user.get('last_login'),
            'email_verified': user.get('email_verified', False)
        }
        
        return jsonify({'user': profile_data}), 200
        
    except Exception as e:
        logger.error(f"Error fetching user profile: {e}")
        return jsonify({'error': 'Failed to fetch profile'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'database': 'connected' if db else 'disconnected'
    }), 200

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)