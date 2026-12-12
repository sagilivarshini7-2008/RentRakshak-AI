import { useState } from 'react'
import { readPDF } from './documentReader'
import { readImage } from './imageReader'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [documentData, setDocumentData] = useState(null)
  const [language, setLanguage] = useState('English')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [checkedItems, setCheckedItems] = useState([])
  const [question, setQuestion] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [chatLoading, setChatLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')

  async function handleFileChange(event) {
    const selectedFile = event.target.files[0]
    if (!selectedFile) return

    const allowedTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png'
]

const allowedExtensions = /\.(pdf|jpg|jpeg|png)$/i

if (
  !allowedExtensions.test(selectedFile.name) ||
  (selectedFile.type && !allowedTypes.includes(selectedFile.type))
) {
  setError('Please upload only PDF, JPG, JPEG or PNG files.')
  event.target.value = ''
  return
}

    setFile(selectedFile)
    setDocumentData(null)
    setResult(null)
    setError('')
    setProgress(0)
    setCheckedItems([])
    setChatMessages([])
    setLoading(true)
    setActiveTab('analyze')

    try {
      const data = selectedFile.type === 'application/pdf'
        ? await readPDF(selectedFile)
        : await readImage(selectedFile, setProgress)

      setDocumentData(data)
    } catch (err) {
      setError(err.message || 'Unable to read this document.')
    } finally {
      setLoading(false)
    }
  }

  async function analyzeDocument() {
    if (!documentData) return

    if (documentData.totalPages < 1) {
      setError('Please upload a document with at least one page.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setChatMessages([])

    try {
      const response = await fetch('https://rentrakshak-ai.onrender.com/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pages: documentData.pages,
          language
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed.')
      }

      setResult(data)
      setActiveTab('analysis')
    } catch (err) {
      setError(err.message || 'Unable to connect to Gemini.')
    } finally {
      setLoading(false)
    }
  }

  async function askQuestion(event) {
    event.preventDefault()

    const currentQuestion = question.trim()
    if (!currentQuestion || !documentData || chatLoading) return

    setChatMessages(previous => [
      ...previous,
      { role: 'user', text: currentQuestion }
    ])
    setQuestion('')
    setChatLoading(true)

    try {
      const response = await fetch('https://rentrakshak-ai.onrender.com/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pages: documentData.pages,
          question: currentQuestion,
          language
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to answer your question.')
      }

      setChatMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          text: data.answer,
          page: data.page,
          quote: data.quote
        }
      ])
    } catch (err) {
      setChatMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          text: `Sorry, an error occurred: ${err.message}`
        }
      ])
    } finally {
      setChatLoading(false)
    }
  }

  function removeFile() {
    setFile(null)
    setDocumentData(null)
    setResult(null)
    setError('')
    setProgress(0)
    setCheckedItems([])
    setChatMessages([])
    setQuestion('')

    const upload = document.getElementById('agreement-upload')
    if (upload) upload.value = ''
  }

  function toggleChecklist(index) {
    setCheckedItems(previous =>
      previous.includes(index)
        ? previous.filter(item => item !== index)
        : [...previous, index]
    )
  }

  function startNewAnalysis() {
    removeFile()
    setActiveTab('analyze')
  }

  const riskCount = result?.risks?.length || 0
  const completedCount = checkedItems.length
  const checklistCount = result?.checklist?.length || 0

  return (
    <div className="dashboard-app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🛡️</div>
          <div>
            <h2>RentRakshak</h2>
            <span>AI RENTAL PROTECTION</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={activeTab === 'analyze' ? 'active' : ''}
            onClick={() => setActiveTab('analyze')}
          >
            <span>📄</span> Analyze Agreement
          </button>

          <button
            className={activeTab === 'analysis' ? 'active' : ''}
            onClick={() => result && setActiveTab('analysis')}
            disabled={!result}
          >
            <span>📊</span> Analysis Results
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">💡</div>
            <h4>Know before you sign.</h4>
            <p>Understand your rental agreement with AI assistance.</p>
            <button onClick={startNewAnalysis}>Start analysing →</button>
          </div>

          <div className="sidebar-footer">
            <span>🔒 Private document processing</span>
            <p>RentRakshak AI · 2026</p>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <div className="breadcrumb">
              Workspace / {
                activeTab === 'analysis'
                  ? 'Analysis'
                  : activeTab === 'analyze'
                    ? 'Analyze Agreement'
                    : 'Dashboard'
              }
            </div>
            <h3>
              {activeTab === 'analysis'
                ? 'Agreement Analysis'
                : activeTab === 'analyze'
                  ? 'Analyze Your Agreement'
                  : 'Dashboard Overview'}
            </h3>
          </div>

          <div className="topbar-right">
            <div className="secure-label">
              <span>●</span> Secure Workspace
            </div>
            <div className="profile-circle">R</div>
          </div>
        </header>

        <div className="dashboard-content">
          {activeTab === 'dashboard' && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="welcome-tag">YOUR RENTAL SAFETY ASSISTANT</span>
                  <h1>Understand before <span>you sign.</span></h1>
                  <p>
                    Your rental agreement, explained in simple language.
                    Discover important terms and potential risks before signing.
                  </p>
                  <button
                    className="primary-action"
                    onClick={() => setActiveTab('analyze')}
                  >
                    + Analyze an Agreement
                  </button>
                </div>
                <div className="welcome-art">🛡️</div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon blue-icon">📄</div>
                  <span>Document status</span>
                  <h2>{result ? 'Analyzed' : 'Ready'}</h2>
                  <small>
                    {result ? 'Latest document processed' : 'Upload your first agreement'}
                  </small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon amber-icon">⚠️</div>
                  <span>Potential risks</span>
                  <h2>{result ? riskCount : '—'}</h2>
                  <small>
                    {result ? 'Found in latest analysis' : 'Awaiting document analysis'}
                  </small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green-icon">✓</div>
                  <span>Checklist progress</span>
                  <h2>{result ? `${completedCount}/${checklistCount}` : '—'}</h2>
                  <small>{result ? 'Tasks completed' : 'No checklist yet'}</small>
                </div>
              </section>

              <section className="section-heading">
                <div>
                  <h2>What would you like to do?</h2>
                  <p>Choose a tool to get started.</p>
                </div>
              </section>

              <section className="action-grid">
                <button
                  className="action-card"
                  onClick={() => setActiveTab('analyze')}
                >
                  <div className="action-icon">📄</div>
                  <h3>Analyze Agreement</h3>
                  <p>Upload a PDF or photo to understand your rental terms.</p>
                  <span>Get started →</span>
                </button>

                <button
                  className="action-card"
                  onClick={() => result && setActiveTab('analysis')}
                  disabled={!result}
                >
                  <div className="action-icon">⚠️</div>
                  <h3>Review Risk Warnings</h3>
                  <p>Find unusual clauses and important missing details.</p>
                  <span>
                    {result ? 'View analysis →' : 'Analyze a document first'}
                  </span>
                </button>

                <button
                  className="action-card"
                  onClick={() => {
                    if (result) {
                      setActiveTab('analysis')
                      setTimeout(() => {
                        document.getElementById('document-chat')?.scrollIntoView({
                          behavior: 'smooth'
                        })
                      }, 100)
                    }
                  }}
                  disabled={!result}
                >
                  <div className="action-icon">💬</div>
                  <h3>Ask AI Assistant</h3>
                  <p>Ask questions about your rental agreement.</p>
                  <span>
                    {result ? 'Ask a question →' : 'Analyze a document first'}
                  </span>
                </button>
              </section>

              <section className="info-banner">
                <span>💡</span>
                <div>
                  <strong>Your privacy matters</strong>
                  <p>
                    Your document is processed by this app without being saved
                    to a document database.
                  </p>
                </div>
              </section>
            </>
          )}

          {activeTab === 'analyze' && (
            <>
              <section className="page-intro">
                <span className="welcome-tag">SMART DOCUMENT ANALYSIS</span>
                <h1>Upload your <span>rental agreement.</span></h1>
                <p>
                  We'll extract important information, identify potential risks
                  and explain the terms in your preferred language.
                </p>
              </section>

              <section className="upload-panel">
                <div className="upload-heading">
                  <div>
                    <h2>Upload your document</h2>
                    <p>Supported formats: PDF, JPG, PNG and WebP</p>
                  </div>
                  <span className="upload-badge">🔒 Private</span>
                </div>

                <label htmlFor="agreement-upload" className="upload-zone">
                  <div className="upload-cloud">☁️</div>
                  <h3>Choose your rental agreement</h3>
                  <p>Click here to select a document from your device.</p>
                  <span className="upload-select">Browse Files</span>
                  <small>
                    PDF or image · Maximum size depends on your server configuration
                  </small>
                </label>

                <input
                  id="agreement-upload"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,"
                  onChange={handleFileChange}
                  hidden
                />

                {file && (
                  <div className="file-card">
                    <div className="file-icon">📄</div>
                    <div className="file-details">
                      <strong>{file.name}</strong>
                      <p>{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="remove-file"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {loading && (
                  <div className="loading-panel">
                    <div className="loading-spinner"></div>
                    <div>
                      <strong>
                        {documentData
                          ? 'Gemini is analysing your agreement...'
                          : 'Reading your document...'}
                      </strong>
                      <p>
                        {!documentData && file?.type !== 'application/pdf'
                          ? `OCR progress: ${progress}%`
                          : 'Please wait while we process your document.'}
                      </p>
                    </div>
                  </div>
                )}

                {documentData && (
                  <div className="success-panel">
                    <span>✓</span>
                    <div>
                      <strong>Document read successfully!</strong>
                      <p>
                        {documentData.totalPages} page(s) · {documentData.fullText.length} extracted characters
                      </p>
                    </div>
                  </div>
                )}

                {documentData && (
                  <div className="language-panel">
                    <label htmlFor="language">Choose analysis language</label>
                    <select
                      id="language"
                      value={language}
                      onChange={event => setLanguage(event.target.value)}
                    >
                      <option value="English">English</option>
                      <option value="Telugu">తెలుగు (Telugu)</option>
                    </select>

                    <button
                      className="primary-action analyze-action"
                      onClick={analyzeDocument}
                      disabled={loading}
                    >
                      {loading ? 'Analysing...' : '✨ Analyse My Agreement'}
                    </button>
                  </div>
                )}

                {error && (
                  <div className="error-panel">
                    <strong>Something went wrong</strong>
                    <p>{error}</p>
                  </div>
                )}
              </section>

              <section className="upload-tips">
                <h3>What will RentRakshak AI check?</h3>
                <div className="tips-grid">
                  <div>
                    💰 <strong>Rent & Deposit</strong>
                    <p>Important payment details.</p>
                  </div>
                  <div>
                    📅 <strong>Dates & Deadlines</strong>
                    <p>Notice periods and dates.</p>
                  </div>
                  <div>
                    ⚠️ <strong>Potential Risks</strong>
                    <p>Unusual or missing terms.</p>
                  </div>
                  <div>
                    📝 <strong>Responsibilities</strong>
                    <p>Tenant and landlord duties.</p>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'analysis' && result && (
            <>
              <section className="analysis-welcome">
                <div>
                  <span className="welcome-tag">AI ANALYSIS COMPLETE</span>
                  <h1>Your agreement, <span>explained.</span></h1>
                  <p>
                    Review the findings and understand important terms before signing.
                  </p>
                </div>
                <button
                  className="secondary-action"
                  onClick={startNewAnalysis}
                >
                  + New Analysis
                </button>
              </section>

              <section className="analysis-stats">
                <div className="mini-stat">
                  <span>📄</span>
                  <div>
                    <small>Pages processed</small>
                    <strong>{documentData?.totalPages || 0}</strong>
                  </div>
                </div>
                <div className="mini-stat">
                  <span>⚠️</span>
                  <div>
                    <small>Potential risks</small>
                    <strong>{riskCount}</strong>
                  </div>
                </div>
                <div className="mini-stat">
                  <span>✓</span>
                  <div>
                    <small>Checklist progress</small>
                    <strong>{completedCount}/{checklistCount}</strong>
                  </div>
                </div>
              </section>

              <section className="analysis-card summary-card">
                <div className="card-heading">
                  <div className="result-icon">📖</div>
                  <div>
                    <h2>Simple Summary</h2>
                    <p>Understand your agreement in simple words.</p>
                  </div>
                </div>
                <p className="summary-text">
                  {result.summary || 'The document does not provide a summary.'}
                </p>
              </section>

              <section className="analysis-card">
                <div className="card-heading">
                  <div className="result-icon">💰</div>
                  <div>
                    <h2>Key Facts</h2>
                    <p>Important information found in the document.</p>
                  </div>
                </div>

                {result.keyFacts?.length ? (
                  result.keyFacts.map((fact, index) => (
                    <div className="result-item" key={index}>
                      <strong>{fact.title}: </strong>{fact.value}
                      <Source page={fact.page} quote={fact.quote} />
                    </div>
                  ))
                ) : (
                  <p className="empty-result">The document doesn't say.</p>
                )}
              </section>

              <section className="analysis-card">
                <div className="card-heading">
                  <div className="result-icon">📅</div>
                  <div>
                    <h2>Deadlines</h2>
                    <p>Important dates and notice periods.</p>
                  </div>
                </div>

                {result.deadlines?.length ? (
                  result.deadlines.map((item, index) => (
                    <div className="result-item" key={index}>
                      <strong>{item.title}: </strong>{item.value}
                      <Source page={item.page} quote={item.quote} />
                    </div>
                  ))
                ) : (
                  <p className="empty-result">The document doesn't say.</p>
                )}
              </section>

              <section className="analysis-card">
                <div className="card-heading">
                  <div className="result-icon">📝</div>
                  <div>
                    <h2>Responsibilities</h2>
                    <p>What the tenant and landlord must do.</p>
                  </div>
                </div>

                {result.obligations?.length ? (
                  result.obligations.map((item, index) => (
                    <div className="result-item" key={index}>
                      <strong>{item.party}: </strong>{item.description}
                      <Source page={item.page} quote={item.quote} />
                    </div>
                  ))
                ) : (
                  <p className="empty-result">The document doesn't say.</p>
                )}
              </section>

              <section className="analysis-card">
                <div className="card-heading">
                  <div className="result-icon risk-icon">⚠️</div>
                  <div>
                    <h2>Potential Risk Warnings</h2>
                    <p>Clauses that may need your attention.</p>
                  </div>
                </div>

                <div className="analysis-content">
                  {result.risks?.length ? (
                    result.risks.map((risk, index) => (
                      <div className="risk-item" key={index}>
                        <div className="risk-top">
                          <strong>{risk.title}</strong>
                          <span className={`risk-badge ${(risk.severity || 'medium').toLowerCase()}`}>
                            {risk.severity || 'Review'}
                          </span>
                        </div>
                        <p>{risk.reason}</p>
                        <div className="source-quote">
                          <strong>Source: Page {risk.page}</strong>
                          <p>“{risk.quote}”</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="empty-state">
                      No specific potential risks were identified.
                    </p>
                  )}
                </div>
              </section>

            <section className="analysis-card">
  <div className="card-heading">
    <div className="result-icon checklist-icon">✓</div>
    <div>
      <h2>Your Next-Step Checklist</h2>
      <p>Track what you need to verify before signing.</p>
    </div>
  </div>

  <div className="analysis-content">
    {result.checklist?.length ? (
      <>
        <div className="checklist-progress">
          <span>Completed: {completedCount} / {checklistCount}</span>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${checklistCount ? (completedCount / checklistCount) * 100 : 0}%`
              }}
            />
          </div>
        </div>

        {result.checklist.map((item, index) => (
          <label className="checklist-item" key={index}>
            <input
              type="checkbox"
              checked={checkedItems.includes(index)}
              onChange={() => toggleChecklist(index)}
            />
            <span>
              {typeof item === 'string'
                ? item
                : item.task || item.text || item.description || 'Review this item'}
            </span>
          </label>
        ))}
      </>
    ) : (
      <p className="empty-state">No checklist items were generated.</p>
    )}
  </div>
</section>

              
              <section className="analysis-card chat-card" id="document-chat">
  <div className="card-heading">
    <div className="result-icon chat-icon">💬</div>
    <div>
      <h2>Ask Your Agreement</h2>
      <p>Your personal rental agreement assistant</p>
    </div>
  </div>

  <div className="chat-wrapper">
    <div className="chat-header">
      <div className="chat-avatar">AI</div>
      <div>
        <strong>RentRakshak Assistant</strong>
        <p>Answers based on your uploaded agreement</p>
      </div>
      <span className="chat-status">● Online</span>
    </div>

    <div className="chat-messages">
      {chatMessages.length === 0 && (
        <div className="empty-chat">
          <div className="chat-welcome-icon">✦</div>
          <h3>What would you like to understand?</h3>
          <p>Ask anything about your rental agreement.</p>

          <div className="suggested-questions">
            <button type="button" onClick={() => setQuestion('What is the security deposit amount?')}>
              💰 Security deposit amount
            </button>
            <button type="button" onClick={() => setQuestion('How much notice must I give before leaving?')}>
              📅 Notice period
            </button>
            <button type="button" onClick={() => setQuestion('What happens if I leave early?')}>
              📄 Early termination
            </button>
          </div>
        </div>
      )}

      {chatMessages.map((message, index) => (
        <div
          className={`chat-message ${message.role === 'user' ? 'user-message' : 'ai-message'}`}
          key={index}
        >
          <div className="chat-message-content">
  {message.text}
</div>

{message.role === 'assistant' && (message.page || message.quote) && (
  <div className="chat-source">
    {message.page && <strong>Source: Page {message.page}</strong>}

    {message.quote && (
      <blockquote>
        "{message.quote}"
      </blockquote>
    )}
  </div>
)}
        </div>
      ))}
    </div>

    <form
  className="chat-input-area"
  onSubmit={askQuestion}
>
  <input
    type="text"
    value={question}
    onChange={(e) => setQuestion(e.target.value)}
    placeholder="Ask about rent, deposit, notice period..."
  />

  <button type="submit" disabled={!question.trim() || chatLoading}>
    {chatLoading ? 'Sending...' : 'Send ➤'}
  </button>
</form>

    <p className="chat-footnote">
      AI responses are based on your uploaded document. Always verify important terms.
    </p>
  </div>
</section>

              <div className="disclaimer-card">
                <strong>Important Notice</strong>
                <p>{result.disclaimer}</p>
                <p>
                  This tool provides general information, not professional legal advice.
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={startNewAnalysis}
              >
                Analyse Again
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function Source({ page, quote }) {
  if (!page && !quote) return null

  return (
    <div className="source-quote">
      {page && <strong>Source: Page {page}</strong>}
      {quote && <p>“{quote}”</p>}
    </div>
  )
}

export default App