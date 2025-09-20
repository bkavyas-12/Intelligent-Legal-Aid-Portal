# Legal Aid Portal

A comprehensive legal aid platform built with React (frontend) and Flask (backend) that provides AI-powered legal assistance, case management, and similar case analysis.

## Features

### Frontend (React)
- **Modern UI/UX**: Built with React, TypeScript, and Tailwind CSS
- **Responsive Design**: Optimized for all devices with smooth animations
- **User Authentication**: Secure login/registration with session management
- **Case Management**: Submit, track, and manage legal cases
- **Similar Cases**: View resolved cases similar to your situation
- **Profile Management**: User profile with avatar and settings
- **Real-time Notifications**: Toast notifications for user feedback
- **Smooth Animations**: Micro-interactions and page transitions

### Backend (Flask)
- **RESTful API**: Clean Flask API with proper error handling
- **MongoDB Integration**: Secure data storage with proper indexing
- **Email Notifications**: Automated email confirmations and notifications
- **Legal Case Analysis**: AI-powered case validation and guidance
- **Similar Case Matching**: Advanced algorithm to find relevant precedents
- **Session Management**: Secure authentication with Flask sessions
- **Legal Database**: Comprehensive Indian law sections and case database

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Axios for API communication
- Lucide React for icons
- Context API for state management

### Backend
- Flask (Python web framework)
- MongoDB for data storage
- Flask-Mail for email functionality
- Flask-CORS for cross-origin requests
- Werkzeug for security utilities
- PyMongo for database operations

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv legal_aid_env
source legal_aid_env/bin/activate  # On Windows: legal_aid_env\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- `MONGO_URI`: Your MongoDB connection string
- `MAIL_USERNAME`: Gmail address (legalaidportal@gmail.com)
- `MAIL_PASSWORD`: Gmail app password
- `SECRET_KEY`: Your Flask secret key

5. Start the backend server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key-here
MONGO_URI=mongodb://localhost:27017/legal_aid_portal
MAIL_USERNAME=legalaidportal@gmail.com
MAIL_PASSWORD=your-gmail-app-password
FLASK_ENV=development
PORT=5000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000
```

## Features in Detail

### User Authentication
- Secure registration with email confirmation
- Login with session management
- User profile with avatar generation
- Password validation and security

### Case Management
- Submit detailed legal cases with categories
- AI-powered legal validation
- Applicable law section identification
- Urgency level classification
- Status tracking (pending/resolved)

### Similar Cases Database
- Advanced similarity matching algorithm
- Resolved case precedents
- Outcome information
- Percentage match scoring

### Email Notifications
- Welcome email on registration
- Login notifications for security
- Case submission confirmations
- Professional email templates

### Legal Database Integration
- Comprehensive Indian law sections
- IPC sections with descriptions
- Sample resolved cases
- Legal precedent matching

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user/profile` - Get user profile

### Case Management
- `POST /api/submit-case` - Submit new case
- `GET /api/user-cases` - Get user's cases
- `GET /api/case/:id` - Get case details
- `POST /api/similar-cases` - Get similar cases

### System
- `GET /api/health` - Health check

## Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  avatar: String (URL),
  created_at: Date,
  last_login: Date,
  email_verified: Boolean,
  is_active: Boolean
}
```

### Cases Collection
```javascript
{
  user_id: ObjectId,
  title: String,
  description: String,
  category: String,
  urgency: String,
  location: String,
  status: String,
  applicable_sections: [String],
  legal_validation: Object,
  created_at: Date,
  updated_at: Date
}
```

### Legal Sections Collection
```javascript
{
  section: String,
  title: String,
  description: String,
  category: String,
  act: String
}
```

## Legal Categories Supported

- Criminal Law
- Civil Law
- Family Law
- Property Law
- Corporate Law
- Labor Law
- Consumer Protection
- Domestic Violence
- Other

## Email Configuration

The system uses Gmail SMTP for sending emails. To set up:

1. Create a Gmail app password (not your regular password)
2. Set `MAIL_USERNAME` to your Gmail address
3. Set `MAIL_PASSWORD` to your Gmail app password
4. The system will send emails from `legalaidportal@gmail.com`

## Security Features

- Password hashing with Werkzeug
- Session-based authentication
- CORS protection
- Input validation and sanitization
- MongoDB injection protection
- Email verification
- Secure cookie handling

## Development Notes

- The frontend uses Vite for fast development and hot reloading
- Tailwind CSS provides utility-first styling with custom animations
- The backend includes comprehensive error handling and logging
- MongoDB indexes are automatically created for optimal performance
- Email sending is configurable (can be disabled for testing)

## Production Deployment

### Backend
- Use environment variables for all configuration
- Enable HTTPS/SSL
- Use a production WSGI server (Gunicorn/uWSGI)
- Configure MongoDB with authentication
- Set up proper logging and monitoring

### Frontend
- Build for production: `npm run build`
- Serve static files with a web server (Nginx/Apache)
- Configure environment variables for production API
- Enable HTTPS and security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support or questions, please contact the development team or create an issue in the repository.