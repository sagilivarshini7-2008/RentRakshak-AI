import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const app = express()
const PORT =  process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'RentRakshak AI server is running',
    geminiKeyLoaded: Boolean(process.env.GEMINI_API_KEY)
  })
})

function getDocumentText(pages) {
  if (!Array.isArray(pages) || pages.length < 1) {
    throw new Error('Please provide a document containing at least one page.')
  }

  const text = pages
    .map(page => `PAGE ${page.pageNumber}\n${page.text || ''}`)
    .join('\n\n')

  if (!text.trim()) {
    throw new Error('No readable document text was found.')
  }

  return text
}

app.post('/api/analyze', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return res.status(500).json({
        error: 'Gemini API key is missing from the backend .env file.'
      })
    }

    const { pages, language = 'English' } = req.body
    const documentText = getDocumentText(pages)
    const ai = new GoogleGenAI({ apiKey })

    const prompt = `
You are RentRakshak AI, an assistant explaining residential
rental agreements to students in simple language.

Analyze ONLY the supplied document.
Never invent facts, dates, amounts or quotes.
Never claim that a clause is illegal.
If information is absent, write "The document doesn't say."

Return valid JSON in this structure:

{
  "summary": "Simple explanation in the requested language",
  "keyFacts": [
    {
      "title": "Rent",
      "value": "Extracted value",
      "page": 1,
      "quote": "Exact words from the document"
    }
  ],
  "deadlines": [
    {
      "title": "Deadline",
      "value": "Date or timing",
      "page": 1,
      "quote": "Exact words from the document"
    }
  ],
  "obligations": [
    {
      "party": "Tenant or landlord",
      "description": "Responsibility",
      "page": 1,
      "quote": "Exact words from the document"
    }
  ],
  "risks": [
    {
      "title": "Potential concern",
      "reason": "Why this may be risky",
      "severity": "Low, Medium or High",
      "page": 1,
      "quote": "Exact words from the document"
    }
  ],
  "checklist": [
    "Action the tenant should consider"
  ],
  "disclaimer": "This is general information, not legal or financial advice. Consult a qualified professional for legal decisions."
}

Every fact and risk must have an accurate page number
and exact supporting quote.
Do not invent evidence.
RISK DETECTION RULES:

Carefully examine the entire rental agreement for these
potential tenant risks:

1. Security deposit:
   - Blank or unspecified deposit amount.
   - Unclear refund conditions.
   - Unexplained deductions or deposit forfeiture.

2. Rent and payments:
   - Unclear rent amount or payment due date.
   - Unspecified or potentially excessive late fees.
   - Unclear rent increase conditions.

3. Agreement duration:
   - Missing or unclear start and end dates.
   - Unclear renewal conditions.
   - Unclear notice period or termination conditions.

4. Tenant responsibilities:
   - Unclear maintenance and repair responsibilities.
   - Unreasonable penalties or restrictions.
   - Unclear responsibility for utility bills.

5. Landlord responsibilities:
   - Unclear repair obligations.
   - Unclear conditions for entering the property.
   - Unclear obligations regarding deposit refunds.

6. Unfair or unclear clauses:
   - Conditions that give one party significantly more
     control or protection than the other.
   - Contradictory or ambiguous terms.
   - Blank fields that could cause disputes.

IMPORTANT:
- Analyse the actual wording and context, not just keywords.
- Do not treat every unusual condition as a risk.
- Do not automatically call a clause illegal.
- Do not invent laws, amounts or agreement conditions.
- Explain why each identified condition may create a problem.
- Suggest what the tenant should clarify before signing.
- Use High severity only for serious potential problems.
- Use Medium for important unclear conditions.
- Use Low for minor concerns.
- Every risk must include its exact supporting quotation
  and correct page number.
- Never create a quotation that is not in the document.
- Do not report a missing clause as a documented risk
  unless you can provide genuine supporting evidence.
- If no supported risks are identified, return [].

Use simple ${language}.

DOCUMENT:
${documentText}
`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    })

    const result = JSON.parse(response.text)
    console.log('RAW CHECKLIST:', JSON.stringify(result.checklist, null, 2))

// Ensure checklist is always an array of separate tasks
if (!Array.isArray(result.checklist)) {
  result.checklist = []
}

// Split a paragraph into separate tasks if Gemini returns one string
result.checklist = result.checklist
  .flatMap(item => {
    if (typeof item !== 'string') {
      return [item.task || item.text || item.description || '']
    }

    return item
      .split(/(?<=[.!?।])\s*(?=[A-Z])/u)
      .map(task => task.trim())
      .filter(Boolean)
  })
  .filter(Boolean)

res.json(result)

  } catch (error) {
    console.error('Gemini analysis error:', error)
    res.status(500).json({
      error: error.message || 'Unable to analyse the agreement.'
    })
  }
})

app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      return res.status(500).json({
        error: 'Gemini API key is missing.'
      })
    }

    const {
      pages,
      question,
      language = 'English'
    } = req.body

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: 'Please enter a question.'
      })
    }

    const documentText = getDocumentText(pages)
    const ai = new GoogleGenAI({ apiKey })

    const prompt = `
You are RentRakshak AI, answering questions about a rental agreement.

RULES:
1. Use ONLY the supplied agreement.
2. Never guess or invent information.
3. If the answer is missing, say:
   "The document doesn't say."
4. Give the exact page number supporting your answer.
5. Give a short exact quote from the document.
6. Explain in simple ${language}.
7. Do not claim that any clause is illegal.
8. This is general information, not legal advice.

Return ONLY valid JSON in this format:

{
  "answer": "Clear answer in simple language",
  "page": 1,
  "quote": "Exact supporting quote"
}

If no supporting information exists, use:
{
  "answer": "The document doesn't say.",
  "page": null,
  "quote": ""
}

USER QUESTION:
${question}

RENTAL AGREEMENT:
${documentText}
`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    })

    const answer = JSON.parse(response.text)

    res.json(answer)

  } catch (error) {
    console.error('Gemini chat error:', error)

    res.status(500).json({
      error: error.message || 'Unable to answer your question.'
    })
  }
})

app.listen(PORT, () => {
  console.log(`RentRakshak AI server running at http://localhost:${PORT}`)
  console.log(
    'Gemini API key loaded:',
    Boolean(process.env.GEMINI_API_KEY)
  )
})