import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, AlertCircle, CheckCircle, Clock, Scale, FileText, Users } from 'lucide-react';
import { casesAPI } from '../services/api';
import { useNotification } from '../contexts/NotificationContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

interface Case {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  urgency: string;
  location: string;
  created_at: string;
  applicable_sections?: string[];
  legal_validation?: {
    is_valid: boolean;
    message: string;
    validated_at: string;
  };
}

interface SimilarCase {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  outcome?: string;
  similarity: number;
  resolved_at?: string;
}

const CaseDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { addNotification } = useNotification();
  const [case_item, setCase] = useState<Case | null>(null);
  const [similarCases, setSimilarCases] = useState<SimilarCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCaseDetails();
    }
  }, [id]);

  const fetchCaseDetails = async () => {
    try {
      const response = await casesAPI.getCaseDetails(id!);
      const caseData = response.data.case;
      setCase(caseData);
      
      // Fetch similar cases
      if (caseData.description && caseData.category) {
        setLoadingSimilar(true);
        try {
          const similarResponse = await casesAPI.getSimilarCases({
            description: caseData.description,
            category: caseData.category
          });
          setSimilarCases(similarResponse.data.similar_cases || []);
        } catch (error) {
          console.error('Failed to fetch similar cases:', error);
        } finally {
          setLoadingSimilar(false);
        }
      }
    } catch (error: any) {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to fetch case details'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'resolved':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading case details..." />;
  }

  if (!case_item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Case not found</h1>
          <Link
            to="/dashboard"
            className="text-blue-600 hover:text-blue-500 font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/dashboard"
          className="inline-flex items-center text-blue-600 hover:text-blue-500 font-medium mb-6 transition-colors duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Case Header */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-2xl font-bold text-gray-900 pr-4">
                  {case_item.title}
                </h1>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(case_item.status)}`}>
                    {getStatusIcon(case_item.status)}
                    <span className="ml-1 capitalize">{case_item.status}</span>
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getUrgencyColor(case_item.urgency)}`}>
                    {case_item.urgency} priority
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Submitted: {new Date(case_item.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{case_item.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Scale className="h-4 w-4" />
                  <span className="capitalize">{case_item.category} Law</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Case Description</h3>
                <p className="text-gray-700 leading-relaxed">
                  {case_item.description}
                </p>
              </div>
            </div>

            {/* Legal Analysis */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Scale className="h-5 w-5 text-blue-600" />
                Legal Analysis
              </h2>

              {case_item.legal_validation && (
                <div className={`p-4 rounded-lg border mb-6 ${
                  case_item.legal_validation.is_valid 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {case_item.legal_validation.is_valid ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      case_item.legal_validation.is_valid 
                        ? 'text-green-800' 
                        : 'text-red-800'
                    }`}>
                      {case_item.legal_validation.is_valid ? 'Valid Legal Case' : 'Requires Additional Information'}
                    </span>
                  </div>
                  <p className={
                    case_item.legal_validation.is_valid 
                      ? 'text-green-700' 
                      : 'text-red-700'
                  }>
                    {case_item.legal_validation.message}
                  </p>
                </div>
              )}

              {case_item.applicable_sections && case_item.applicable_sections.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Applicable Legal Sections</h3>
                  <div className="space-y-2">
                    {case_item.applicable_sections.map((section, index) => (
                      <div 
                        key={index}
                        className="bg-blue-50 border border-blue-200 rounded-lg p-3"
                      >
                        <span className="text-blue-800 font-medium">{section}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Similar Cases */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Similar Resolved Cases
              </h2>

              {loadingSimilar ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Finding similar cases...</p>
                </div>
              ) : similarCases.length > 0 ? (
                <div className="space-y-4">
                  {similarCases.map((similar, index) => (
                    <div 
                      key={similar._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{similar.title}</h4>
                        <span className="text-sm text-blue-600 font-medium">
                          {similar.similarity}% match
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                        {similar.description}
                      </p>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(similar.status)}`}>
                            {similar.status}
                          </span>
                          <span className="text-gray-500 capitalize">{similar.category}</span>
                        </div>
                        {similar.outcome && (
                          <span className="text-green-600 font-medium">
                            {similar.outcome}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No similar cases found at this time.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Next Steps */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Next Steps</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">1</span>
                  </div>
                  <p className="text-gray-700 text-sm">Gather all relevant documents and evidence</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">2</span>
                  </div>
                  <p className="text-gray-700 text-sm">Consult with a qualified lawyer in your area</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">3</span>
                  </div>
                  <p className="text-gray-700 text-sm">File appropriate legal documents if required</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-blue-600 text-xs font-bold">4</span>
                  </div>
                  <p className="text-gray-700 text-sm">Follow up on case progress regularly</p>
                </div>
              </div>
            </div>

            {/* Case Info */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Case Information</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">Case ID</span>
                  <p className="text-sm text-gray-900 font-mono">{case_item._id}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Category</span>
                  <p className="text-sm text-gray-900 capitalize">{case_item.category} Law</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Priority</span>
                  <p className="text-sm text-gray-900 capitalize">{case_item.urgency}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Location</span>
                  <p className="text-sm text-gray-900">{case_item.location}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Status</span>
                  <p className="text-sm text-gray-900 capitalize">{case_item.status}</p>
                </div>
              </div>
            </div>

            {/* Contact Help */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Need Additional Help?</h3>
              <p className="text-blue-700 text-sm mb-4">
                If you need further assistance with your case, consider consulting with a qualified legal professional.
              </p>
              <Link
                to="/submit-case"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 inline-block"
              >
                Submit Another Case
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseDetails;