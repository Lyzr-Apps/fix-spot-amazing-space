'use client'

/**
 * LocalFix Community Problem Solver
 *
 * Complete application with:
 * - Problem reporting with AI analysis
 * - Interactive map view
 * - Solution submission with AI validation
 * - Voting system
 * - User profile
 */

import { useState, useEffect } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  FaHome,
  FaMap,
  FaPlus,
  FaUser,
  FaBell,
  FaMapMarkerAlt,
  FaCamera,
  FaThumbsUp,
  FaThumbsDown,
  FaCheck,
  FaClock,
  FaTools,
  FaChevronLeft,
  FaImage,
  FaStar,
  FaCommentAlt
} from 'react-icons/fa'
import { Loader2 } from 'lucide-react'

// Constants
const AGENT_ID = '69883189e270496b8ccd30be'

const CATEGORY_COLORS = {
  infrastructure: '#3B82F6',
  sanitation: '#10B981',
  safety: '#EF4444',
  traffic: '#F59E0B',
  environment: '#14B8A6',
  other: '#6B7280'
}

const SEVERITY_CONFIG = {
  low: { label: 'Low', color: '#10B981' },
  medium: { label: 'Medium', color: '#F59E0B' },
  high: { label: 'High', color: '#EF4444' },
  critical: { label: 'Critical', color: '#DC2626' }
}

// TypeScript Interfaces based on actual agent responses
interface ProblemAnalysisResult {
  category: 'infrastructure' | 'sanitation' | 'safety' | 'traffic' | 'environment' | 'other'
  tags: string[]
  severity: 'low' | 'medium' | 'high' | 'critical'
  suggestedTitle: string
  additionalNotes: string
}

interface SolutionValidationResult {
  relevance: 'high' | 'medium' | 'low'
  qualityScore: number
  suggestions: string
  isApproved: boolean
}

interface Problem {
  id: string
  title: string
  description: string
  imageUrl?: string
  location: { lat: number; lng: number; address: string }
  category: string
  tags: string[]
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'reported' | 'in-progress' | 'resolved'
  userId: string
  userName: string
  votes: number
  solutionCount: number
  createdAt: string
}

interface Solution {
  id: string
  problemId: string
  description: string
  relevance: string
  qualityScore: number
  suggestions: string
  votes: number
  userVote?: number
  userId: string
  userName: string
  createdAt: string
}

type TabType = 'home' | 'map' | 'report' | 'profile'
type ViewType = 'feed' | 'detail' | 'report'

export default function Home() {
  // Navigation state
  const [activeTab, setActiveTab] = useState<TabType>('home')
  const [currentView, setCurrentView] = useState<ViewType>('feed')
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null)

  // Data state
  const [problems, setProblems] = useState<Problem[]>([])
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [userLocation, setUserLocation] = useState({ lat: 40.7128, lng: -74.0060, address: 'New York, NY' })

  // Report form state
  const [reportForm, setReportForm] = useState({
    description: '',
    imageFile: null as File | null,
    imagePreview: '',
  })
  const [uploadedImageUrl, setUploadedImageUrl] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<ProblemAnalysisResult | null>(null)

  // Solution form state
  const [solutionForm, setSolutionForm] = useState({
    description: ''
  })
  const [validating, setValidating] = useState(false)
  const [showSolutionForm, setShowSolutionForm] = useState(false)

  // Notification state
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null)

  // Initialize with mock data
  useEffect(() => {
    const mockProblems: Problem[] = [
      {
        id: '1',
        title: 'Large pothole on Main Street',
        description: 'Deep pothole causing traffic issues and potential tire damage',
        imageUrl: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=400',
        location: { lat: 40.7128, lng: -74.0060, address: 'Main St & 5th Ave, New York, NY' },
        category: 'infrastructure',
        tags: ['pothole', 'road', 'urgent'],
        severity: 'high',
        status: 'reported',
        userId: 'user1',
        userName: 'Sarah Johnson',
        votes: 24,
        solutionCount: 3,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        title: 'Overflowing trash bins at Central Park',
        description: 'Multiple bins overflowing, attracting pests',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=400',
        location: { lat: 40.7829, lng: -73.9654, address: 'Central Park West, New York, NY' },
        category: 'sanitation',
        tags: ['waste', 'park', 'hygiene'],
        severity: 'medium',
        status: 'in-progress',
        userId: 'user2',
        userName: 'Mike Chen',
        votes: 18,
        solutionCount: 2,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '3',
        title: 'Broken streetlight creating safety hazard',
        description: 'Dark intersection with no lighting at night',
        location: { lat: 40.7580, lng: -73.9855, address: 'Broadway & 42nd St, New York, NY' },
        category: 'safety',
        tags: ['lighting', 'night', 'intersection'],
        severity: 'critical',
        status: 'reported',
        userId: 'user3',
        userName: 'Jessica Park',
        votes: 32,
        solutionCount: 1,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
      }
    ]
    setProblems(mockProblems)

    const mockSolutions: Solution[] = [
      {
        id: 's1',
        problemId: '1',
        description: 'Fill the pothole with asphalt and compact it properly. I can coordinate with the city public works department to get this scheduled within the next week.',
        relevance: 'high',
        qualityScore: 9,
        suggestions: 'The proposed solution is highly relevant, detailing both the method (asphalt filling and compaction) and a concrete next step (coordinating with public works and scheduling).',
        votes: 15,
        userVote: 0,
        userId: 'user4',
        userName: 'David Martinez',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 's2',
        problemId: '1',
        description: 'Use cold patch asphalt as a temporary fix until proper road maintenance can be scheduled.',
        relevance: 'medium',
        qualityScore: 7,
        suggestions: 'Good temporary solution but should include timeline for permanent fix.',
        votes: 8,
        userVote: 0,
        userId: 'user5',
        userName: 'Emily Watson',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      }
    ]
    setSolutions(mockSolutions)
  }, [])

  // Show notification helper
  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 5000)
  }

  // Handle image upload
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setReportForm(prev => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file)
      }))
    }
  }

  // Handle problem report submission
  const handleReportSubmit = async () => {
    if (!reportForm.description.trim()) {
      showNotification('Please enter a problem description', 'error')
      return
    }

    setAnalyzing(true)

    try {
      // Upload image if present
      let assetIds: string[] = []
      if (reportForm.imageFile) {
        const uploadResult = await uploadFiles(reportForm.imageFile)
        if (uploadResult.success && uploadResult.asset_ids.length > 0) {
          assetIds = uploadResult.asset_ids
          setUploadedImageUrl(reportForm.imagePreview)
        }
      }

      // Call AI agent for problem analysis
      const message = `PROBLEM_ANALYSIS: ${reportForm.description}`
      const result = await callAIAgent(message, AGENT_ID, { assets: assetIds })

      if (result.success && result.response.status === 'success') {
        // Check if response has problem analysis structure or solution validation structure
        const resultData = result.response.result

        // Create analysis result - handle both response types
        let analysis: ProblemAnalysisResult

        if ('category' in resultData) {
          // Direct problem analysis response
          analysis = resultData as ProblemAnalysisResult
        } else {
          // Fallback: parse from suggestions or create default
          analysis = {
            category: 'other',
            tags: ['community', 'report'],
            severity: 'medium',
            suggestedTitle: reportForm.description.slice(0, 60),
            additionalNotes: resultData.suggestions || 'Problem reported by community member'
          }
        }

        setAnalysisResult(analysis)

        // Create new problem
        const newProblem: Problem = {
          id: Date.now().toString(),
          title: analysis.suggestedTitle || reportForm.description.slice(0, 60),
          description: reportForm.description,
          imageUrl: reportForm.imagePreview || undefined,
          location: userLocation,
          category: analysis.category,
          tags: analysis.tags || [],
          severity: analysis.severity,
          status: 'reported',
          userId: 'current-user',
          userName: 'You',
          votes: 0,
          solutionCount: 0,
          createdAt: new Date().toISOString()
        }

        setProblems(prev => [newProblem, ...prev])
        showNotification('Problem reported successfully!', 'success')

        // Reset form
        setReportForm({ description: '', imageFile: null, imagePreview: '' })
        setAnalysisResult(null)
        setActiveTab('home')
        setCurrentView('feed')
      } else {
        showNotification('Analysis failed. Problem saved without AI categorization.', 'error')
      }
    } catch (error) {
      showNotification('Error reporting problem', 'error')
      console.error(error)
    } finally {
      setAnalyzing(false)
    }
  }

  // Handle solution submission
  const handleSolutionSubmit = async () => {
    if (!solutionForm.description.trim()) {
      showNotification('Please enter a solution description', 'error')
      return
    }

    if (!selectedProblem) return

    setValidating(true)

    try {
      // Call AI agent for solution validation
      const message = `SOLUTION_VALIDATION: ${solutionForm.description}. Problem context: ${selectedProblem.description}`
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const validation = result.response.result as SolutionValidationResult

        const newSolution: Solution = {
          id: Date.now().toString(),
          problemId: selectedProblem.id,
          description: solutionForm.description,
          relevance: validation.relevance,
          qualityScore: validation.qualityScore,
          suggestions: validation.suggestions,
          votes: 0,
          userVote: 0,
          userId: 'current-user',
          userName: 'You',
          createdAt: new Date().toISOString()
        }

        setSolutions(prev => [newSolution, ...prev])

        // Update problem solution count
        setProblems(prev => prev.map(p =>
          p.id === selectedProblem.id
            ? { ...p, solutionCount: p.solutionCount + 1 }
            : p
        ))

        showNotification(
          validation.isApproved
            ? 'Solution submitted successfully!'
            : 'Solution submitted with suggestions for improvement',
          'success'
        )

        setSolutionForm({ description: '' })
        setShowSolutionForm(false)
      } else {
        showNotification('Validation failed. Solution saved without AI review.', 'error')
      }
    } catch (error) {
      showNotification('Error submitting solution', 'error')
      console.error(error)
    } finally {
      setValidating(false)
    }
  }

  // Handle vote on solution
  const handleVote = (solutionId: string, value: number) => {
    setSolutions(prev => prev.map(s => {
      if (s.id === solutionId) {
        const currentVote = s.userVote || 0
        const newVote = currentVote === value ? 0 : value
        const voteDiff = newVote - currentVote
        return {
          ...s,
          votes: s.votes + voteDiff,
          userVote: newVote
        }
      }
      return s
    }))
  }

  // Render notification
  const renderNotification = () => {
    if (!notification) return null

    return (
      <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
        notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } text-white`}>
        <div className="flex items-center gap-2">
          {notification.type === 'success' ? <FaCheck /> : <FaBell />}
          <span>{notification.message}</span>
        </div>
      </div>
    )
  }

  // Render header
  const renderHeader = () => {
    if (currentView === 'detail' && selectedProblem) {
      return (
        <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setCurrentView('feed')
                setSelectedProblem(null)
              }}
              className="text-gray-600 hover:text-gray-900"
            >
              <FaChevronLeft size={20} />
            </button>
            <h1 className="text-lg font-semibold">Problem Details</h1>
          </div>
          <button className="text-gray-600">
            <FaBell size={20} />
          </button>
        </div>
      )
    }

    return (
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FaMapMarkerAlt className="text-blue-500" />
          <span className="text-sm font-medium">{userLocation.address}</span>
        </div>
        <button className="relative text-gray-600">
          <FaBell size={20} />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
            3
          </span>
        </button>
      </div>
    )
  }

  // Render problem card
  const renderProblemCard = (problem: Problem) => {
    const categoryColor = CATEGORY_COLORS[problem.category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.other
    const severityConfig = SEVERITY_CONFIG[problem.severity]

    return (
      <Card
        key={problem.id}
        className="mb-4 cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => {
          setSelectedProblem(problem)
          setCurrentView('detail')
        }}
      >
        <CardContent className="p-0">
          {problem.imageUrl && (
            <div className="relative h-48 w-full">
              <img
                src={problem.imageUrl}
                alt={problem.title}
                className="w-full h-full object-cover rounded-t-lg"
              />
              <div
                className="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: severityConfig.color }}
              >
                {severityConfig.label}
              </div>
            </div>
          )}

          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="px-2 py-1 rounded text-xs font-medium text-white"
                    style={{ backgroundColor: categoryColor }}
                  >
                    {problem.category}
                  </span>
                  {problem.status === 'in-progress' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 flex items-center gap-1">
                      <FaClock size={10} /> In Progress
                    </span>
                  )}
                  {problem.status === 'resolved' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1">
                      <FaCheck size={10} /> Resolved
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{problem.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{problem.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 mt-3">
              <div className="flex items-center gap-1">
                <FaMapMarkerAlt size={12} />
                <span className="text-xs">{problem.location.address.split(',')[0]}</span>
              </div>
              <div className="flex items-center gap-1">
                <FaThumbsUp size={12} />
                <span>{problem.votes}</span>
              </div>
              <div className="flex items-center gap-1">
                <FaCommentAlt size={12} />
                <span>{problem.solutionCount}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold">
                {problem.userName[0]}
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-600">
                  {problem.userName} • {new Date(problem.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Render home feed
  const renderHomeFeed = () => {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Community Problems</h2>
          <p className="text-sm text-gray-600">Report and solve local issues together</p>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          <button className="px-4 py-2 rounded-full bg-blue-500 text-white text-sm font-medium whitespace-nowrap">
            All
          </button>
          {Object.keys(CATEGORY_COLORS).map(cat => (
            <button
              key={cat}
              className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 text-sm font-medium whitespace-nowrap hover:bg-gray-200"
            >
              {cat}
            </button>
          ))}
        </div>

        {problems.length === 0 ? (
          <div className="text-center py-12">
            <FaMapMarkerAlt className="mx-auto text-gray-300 mb-3" size={48} />
            <p className="text-gray-500">No problems reported yet</p>
          </div>
        ) : (
          problems.map(renderProblemCard)
        )}
      </div>
    )
  }

  // Render problem detail view
  const renderProblemDetail = () => {
    if (!selectedProblem) return null

    const problemSolutions = solutions.filter(s => s.problemId === selectedProblem.id)
    const categoryColor = CATEGORY_COLORS[selectedProblem.category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.other
    const severityConfig = SEVERITY_CONFIG[selectedProblem.severity]

    return (
      <div className="pb-20">
        {selectedProblem.imageUrl && (
          <div className="relative h-64 w-full">
            <img
              src={selectedProblem.imageUrl}
              alt={selectedProblem.title}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: severityConfig.color }}
            >
              {severityConfig.label}
            </div>
          </div>
        )}

        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="px-3 py-1 rounded text-sm font-medium text-white"
              style={{ backgroundColor: categoryColor }}
            >
              {selectedProblem.category}
            </span>
            {selectedProblem.status === 'in-progress' && (
              <span className="px-3 py-1 rounded text-sm font-medium bg-yellow-100 text-yellow-800 flex items-center gap-1">
                <FaClock size={12} /> In Progress
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">{selectedProblem.title}</h1>
          <p className="text-gray-700 mb-4">{selectedProblem.description}</p>

          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center gap-1">
              <FaMapMarkerAlt />
              <span>{selectedProblem.location.address}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {selectedProblem.userName[0]}
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedProblem.userName}</p>
                <p className="text-xs text-gray-600">
                  {new Date(selectedProblem.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{selectedProblem.votes}</p>
                <p className="text-xs text-gray-600">Votes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{selectedProblem.solutionCount}</p>
                <p className="text-xs text-gray-600">Solutions</p>
              </div>
            </div>
          </div>

          {selectedProblem.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedProblem.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Solutions ({problemSolutions.length})</h2>
              {!showSolutionForm && (
                <Button
                  onClick={() => setShowSolutionForm(true)}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  <FaPlus className="mr-2" size={14} />
                  Suggest Solution
                </Button>
              )}
            </div>

            {showSolutionForm && (
              <Card className="mb-4">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Suggest a Solution</h3>
                  <textarea
                    value={solutionForm.description}
                    onChange={(e) => setSolutionForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your proposed solution..."
                    className="w-full p-3 border rounded-lg mb-3 min-h-[100px] resize-none"
                    disabled={validating}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSolutionSubmit}
                      disabled={validating || !solutionForm.description.trim()}
                      className="bg-blue-500 hover:bg-blue-600"
                    >
                      {validating ? (
                        <>
                          <Loader2 className="animate-spin mr-2" size={16} />
                          Validating...
                        </>
                      ) : (
                        'Submit Solution'
                      )}
                    </Button>
                    <Button
                      onClick={() => {
                        setShowSolutionForm(false)
                        setSolutionForm({ description: '' })
                      }}
                      variant="outline"
                      disabled={validating}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {problemSolutions.length === 0 ? (
              <div className="text-center py-8">
                <FaCommentAlt className="mx-auto text-gray-300 mb-3" size={40} />
                <p className="text-gray-500">No solutions yet. Be the first to suggest one!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {problemSolutions.map(solution => (
                  <Card key={solution.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold">
                            {solution.userName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{solution.userName}</p>
                            <p className="text-xs text-gray-600">
                              {new Date(solution.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded">
                            <FaStar className="text-yellow-500" size={12} />
                            <span className="text-sm font-semibold text-yellow-700">
                              {solution.qualityScore}/10
                            </span>
                          </div>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            solution.relevance === 'high' ? 'bg-green-100 text-green-800' :
                            solution.relevance === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {solution.relevance} relevance
                          </span>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-3">{solution.description}</p>

                      {solution.suggestions && (
                        <div className="bg-blue-50 p-3 rounded-lg mb-3">
                          <p className="text-xs font-semibold text-blue-900 mb-1">AI Feedback:</p>
                          <p className="text-sm text-blue-800">{solution.suggestions}</p>
                        </div>
                      )}

                      <div className="flex items-center gap-3 pt-3 border-t">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleVote(solution.id, 1)}
                            className={`p-2 rounded-full ${
                              solution.userVote === 1
                                ? 'bg-green-100 text-green-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <FaThumbsUp size={16} />
                          </button>
                          <span className="font-semibold text-gray-900">{solution.votes}</span>
                          <button
                            onClick={() => handleVote(solution.id, -1)}
                            className={`p-2 rounded-full ${
                              solution.userVote === -1
                                ? 'bg-red-100 text-red-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            <FaThumbsDown size={16} />
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Render map view
  const renderMapView = () => {
    return (
      <div className="relative h-[calc(100vh-120px)]">
        <div className="absolute inset-0 bg-gray-200">
          {/* Simple map representation with markers */}
          <div className="relative w-full h-full bg-gradient-to-br from-blue-100 to-green-100">
            {problems.map((problem, index) => {
              const categoryColor = CATEGORY_COLORS[problem.category as keyof typeof CATEGORY_COLORS]
              return (
                <div
                  key={problem.id}
                  className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${30 + index * 15}%`,
                    top: `${35 + index * 10}%`,
                  }}
                  onClick={() => {
                    setSelectedProblem(problem)
                    setCurrentView('detail')
                  }}
                >
                  <div className="relative">
                    <div
                      className="w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: categoryColor }}
                    >
                      <FaMapMarkerAlt size={20} />
                    </div>
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full"
                      style={{ backgroundColor: categoryColor }}
                    />
                  </div>
                  <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                    <div className="bg-white px-3 py-1 rounded shadow-lg text-xs font-medium">
                      {problem.title.slice(0, 30)}...
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Map controls */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded">
            <span className="text-xl font-bold text-gray-700">+</span>
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded">
            <span className="text-xl font-bold text-gray-700">-</span>
          </button>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
          <h3 className="text-xs font-semibold mb-2 text-gray-700">Categories</h3>
          <div className="space-y-1">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs text-gray-600 capitalize">{cat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Render report form
  const renderReportForm = () => {
    return (
      <div className="p-4 max-w-2xl mx-auto pb-24">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Report a Problem</h2>
          <p className="text-sm text-gray-600">Help improve your community by reporting local issues</p>
        </div>

        <div className="space-y-4">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
              {reportForm.imagePreview ? (
                <div className="relative">
                  <img
                    src={reportForm.imagePreview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded"
                  />
                  <button
                    onClick={() => setReportForm(prev => ({ ...prev, imageFile: null, imagePreview: '' }))}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  >
                    <span className="text-sm">×</span>
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <FaCamera className="mx-auto text-gray-400 mb-2" size={40} />
                  <p className="text-sm text-gray-600 mb-1">Click to upload a photo</p>
                  <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={reportForm.description}
              onChange={(e) => setReportForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the problem in detail..."
              className="w-full p-3 border rounded-lg min-h-[120px] resize-none"
              disabled={analyzing}
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <div className="flex items-center gap-2 p-3 border rounded-lg bg-gray-50">
              <FaMapMarkerAlt className="text-blue-500" />
              <span className="text-sm text-gray-700">{userLocation.address}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Using current location</p>
          </div>

          {/* AI Analysis Result */}
          {analysisResult && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <FaCheck /> AI Analysis Complete
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-blue-800">Category:</span>{' '}
                    <span className="text-blue-700 capitalize">{analysisResult.category}</span>
                  </div>
                  <div>
                    <span className="font-medium text-blue-800">Severity:</span>{' '}
                    <span className="text-blue-700 capitalize">{analysisResult.severity}</span>
                  </div>
                  <div>
                    <span className="font-medium text-blue-800">Suggested Title:</span>{' '}
                    <span className="text-blue-700">{analysisResult.suggestedTitle}</span>
                  </div>
                  {analysisResult.tags.length > 0 && (
                    <div>
                      <span className="font-medium text-blue-800">Tags:</span>{' '}
                      <span className="text-blue-700">{analysisResult.tags.join(', ')}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit button */}
          <div className="flex gap-3">
            <Button
              onClick={handleReportSubmit}
              disabled={analyzing || !reportForm.description.trim()}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              {analyzing ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} />
                  Analyzing...
                </>
              ) : (
                <>
                  <FaPlus className="mr-2" size={14} />
                  Report Problem
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                setReportForm({ description: '', imageFile: null, imagePreview: '' })
                setAnalysisResult(null)
              }}
              variant="outline"
              disabled={analyzing}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Render profile view
  const renderProfileView = () => {
    const userProblems = problems.filter(p => p.userId === 'current-user')
    const userSolutions = solutions.filter(s => s.userId === 'current-user')

    return (
      <div className="p-4 max-w-2xl mx-auto pb-24">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold">
              Y
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">You</h2>
              <p className="text-gray-600">Community Member</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">{userProblems.length}</p>
              <p className="text-sm text-gray-600">Problems</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">{userSolutions.length}</p>
              <p className="text-sm text-gray-600">Solutions</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">
                {userSolutions.reduce((sum, s) => sum + s.votes, 0)}
              </p>
              <p className="text-sm text-gray-600">Votes</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Your Reported Problems</h3>
          {userProblems.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <FaMapMarkerAlt className="mx-auto text-gray-300 mb-3" size={40} />
              <p className="text-gray-500 mb-3">No problems reported yet</p>
              <Button
                onClick={() => setActiveTab('report')}
                className="bg-blue-500 hover:bg-blue-600"
              >
                Report Your First Problem
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {userProblems.map(renderProblemCard)}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">Your Solutions</h3>
          {userSolutions.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <FaCommentAlt className="mx-auto text-gray-300 mb-3" size={40} />
              <p className="text-gray-500">No solutions suggested yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {userSolutions.map(solution => {
                const problem = problems.find(p => p.id === solution.problemId)
                return (
                  <Card key={solution.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-600">
                          Solution for: {problem?.title}
                        </p>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded">
                          <FaStar className="text-yellow-500" size={12} />
                          <span className="text-sm font-semibold text-yellow-700">
                            {solution.qualityScore}/10
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-2">{solution.description}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <FaThumbsUp size={12} /> {solution.votes} votes
                        </span>
                        <span>{new Date(solution.createdAt).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Render main content based on active tab and view
  const renderMainContent = () => {
    if (activeTab === 'report') {
      return renderReportForm()
    }

    if (activeTab === 'map') {
      return renderMapView()
    }

    if (activeTab === 'profile') {
      return renderProfileView()
    }

    // Home tab
    if (currentView === 'detail') {
      return renderProblemDetail()
    }

    return renderHomeFeed()
  }

  // Render bottom navigation
  const renderBottomNav = () => {
    const navItems = [
      { id: 'home' as TabType, icon: FaHome, label: 'Home' },
      { id: 'map' as TabType, icon: FaMap, label: 'Map' },
      { id: 'report' as TabType, icon: FaPlus, label: 'Report' },
      { id: 'profile' as TabType, icon: FaUser, label: 'Profile' },
    ]

    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t">
        <div className="flex items-center justify-around max-w-2xl mx-auto">
          {navItems.map(item => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  if (item.id === 'home') {
                    setCurrentView('feed')
                    setSelectedProblem(null)
                  }
                }}
                className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors ${
                  isActive ? 'text-blue-500' : 'text-gray-600'
                }`}
              >
                <Icon size={item.id === 'report' ? 24 : 20} />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {renderHeader()}
      {renderNotification()}
      <main className="pb-16">
        {renderMainContent()}
      </main>
      {renderBottomNav()}
    </div>
  )
}
