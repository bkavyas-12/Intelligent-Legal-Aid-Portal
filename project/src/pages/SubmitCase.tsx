import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, FileText, MapPin, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { casesAPI } from '../services/api';

const SubmitCase = () => {
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    description: '',
    urgency: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const { user } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();

  const categories = [
    { value: 'criminal', label: 'Criminal Law' },
    { value: 'civil', label: 'Civil Law' },
    { value: 'family', label: 'Family Law' },
    { value: 'property', label: 'Property Law' },
    { value: 'corporate', label: 'Corporate Law' },
    { value: 'labor', label: 'Labor Law' },
    { value: 'consumer', label: 'Consumer Protection' },
    { value: 'domestic', label: 'Domestic Violence' },
    { value: 'other', label: 'Other' }
  ];

  const urgencyLevels = [
    { value: 'low', label: 'Low - Can wait several weeks' },
    { value: 'medium', label: 'Medium - Needs attention within days' },
    { value: 'high', label: 'High - Urgent, needs immediate attention' }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Case title is required';
    } else if (formData.title.trim().length < 10) {
      newErrors.title = 'Case title must be at least 10 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Case description is required';
    } else if (formData.description.trim().length < 50) {
      newErrors.description = 'Please provide a detailed description (at least 50 characters)';
    }

    if (!formData.urgency) {
      newErrors.urgency = 'Please select urgency level';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await casesAPI.submitCase(formData);
      
      addNotification({
        type: 'success',
        title: 'Case submitted successfully!',
        message: 'Your case has been analyzed and guidance has been generated. A confirmation email has been sent.'
      });
      
      // Navigate to case details page
      navigate(`/case/${response.data.case_id}`);
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Submission failed',
        message: error.response?.data?.error || 'Failed to submit case. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Submit Your Legal Case
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Describe your legal situation in detail, and our AI-powered system will provide you with expert guidance and similar case precedents.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Category Selection */}
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-3">
                Legal Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`block w-full px-4 py-3 border ${
                  errors.category ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
              >
                <option value="">Select a legal category</option>
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-2 text-sm text-red-600 animate-in slide-in-from-top duration-200">
                  {errors.category}
                </p>
              )}
            </div>

            {/* Case Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-3">
                Case Title *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FileText className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-4 py-3 border ${
                    errors.title ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="Brief summary of your legal issue"
                />
              </div>
              {errors.title && (
                <p className="mt-2 text-sm text-red-600 animate-in slide-in-from-top duration-200">
                  {errors.title}
                </p>
              )}
            </div>

            {/* Case Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-3">
                Detailed Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows={6}
                value={formData.description}
                onChange={handleChange}
                className={`block w-full px-4 py-3 border ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none`}
                placeholder="Provide a detailed description of your legal situation, including relevant facts, dates, parties involved, and any documents you have..."
              />
              <div className="mt-2 flex justify-between items-center">
                {errors.description && (
                  <p className="text-sm text-red-600 animate-in slide-in-from-top duration-200">
                    {errors.description}
                  </p>
                )}
                <p className="text-sm text-gray-500 ml-auto">
                  {formData.description.length} characters (minimum 50 required)
                </p>
              </div>
            </div>

            {/* Urgency Level */}
            <div>
              <label htmlFor="urgency" className="block text-sm font-semibold text-gray-700 mb-3">
                Urgency Level *
              </label>
              <div className="space-y-3">
                {urgencyLevels.map((level) => (
                  <label key={level.value} className="flex items-center">
                    <input
                      type="radio"
                      name="urgency"
                      value={level.value}
                      checked={formData.urgency === level.value}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-3 text-sm text-gray-700">
                      <span className="font-medium">{level.value.charAt(0).toUpperCase() + level.value.slice(1)}:</span> {level.label.split(' - ')[1]}
                    </span>
                  </label>
                ))}
              </div>
              {errors.urgency && (
                <p className="mt-2 text-sm text-red-600 animate-in slide-in-from-top duration-200">
                  {errors.urgency}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-3">
                Location *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  className={`block w-full pl-10 pr-4 py-3 border ${
                    errors.location ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300`}
                  placeholder="City, State (e.g., Mumbai, Maharashtra)"
                />
              </div>
              {errors.location && (
                <p className="mt-2 text-sm text-red-600 animate-in slide-in-from-top duration-200">
                  {errors.location}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className={`flex items-center gap-2 px-8 py-3 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white transition-all duration-300 ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transform hover:scale-105'
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Analyzing Case...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Case
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Help Text */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <AlertTriangle className="h-6 w-6 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-blue-800 mb-2">
                Tips for Better Analysis
              </h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Be as specific and detailed as possible about your situation</li>
                <li>• Include relevant dates, locations, and parties involved</li>
                <li>• Mention any documents or evidence you have</li>
                <li>• Describe the outcome you're seeking</li>
                <li>• Our AI will analyze your case and provide guidance based on similar cases and applicable laws</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitCase;