🏠 RentRakshak AI

Understand Your Rental Agreement Before You Sign.

<p align="center">
  An AI-powered rental agreement assistant built for tenants and students in India.
</p><p align="center">
  <a href="https://rentrakshak-ai.vercel.app">🌐 Live Application</a> ·
  <a href="https://github.com/sagilivarshini7-2008/RentRakshak-AI">💻 GitHub Repository</a>
</p>---

📌 About the Project

Rental agreements often contain complicated legal language that tenants may struggle to understand. This can lead to confusion about security deposits, rent increases, notice periods, responsibilities, and other important conditions.

For students and young tenants, understanding these terms before signing an agreement is especially important.

RentRakshak AI helps tenants understand rental agreements using Artificial Intelligence. Users can upload a rental agreement and receive simple explanations in English or Telugu, identify important conditions, review potentially risky clauses, and ask questions about the document.

Our goal is simple:

Make rental agreements easier to understand, one document at a time.

🎯 Who Is It For?

Our primary users are:

- College students renting accommodation away from home.
- First-time tenants in Hyderabad and other Indian cities.
- Telugu-speaking tenants who prefer explanations in their familiar language.
- People who want to understand rental terms before signing.

✨ Key Features

Feature| Description
📄 Document Upload| Upload rental agreements in PDF or image format.
🌐 Bilingual Analysis| Understand agreements in English and Telugu.
📝 Plain-Language Summary| Convert complicated terms into simpler explanations.
🔍 Key Information Extraction| Identify rent, security deposits, deadlines and obligations.
⚠️ Risk Detection| Highlight potentially unusual or one-sided conditions with reasons.
✅ Action Checklist| Review and tick off important next steps.
💬 AI Document Chat| Ask questions about the uploaded agreement.
🗑️ Remove Document| Clear the uploaded document and its displayed analysis from the application.

🤖 How AI Works

RentRakshak AI uses Google Gemini to analyze document content.

Application workflow:

1. The user uploads a PDF or image.
2. The application extracts readable document text using PDF processing or OCR.
3. The extracted content is sent to the backend for AI analysis.
4. Gemini processes the content and generates explanations and important information.
5. The application displays the results in the selected language.
6. Users can ask follow-up questions about the uploaded document.

The AI is intended to stay grounded in the uploaded document. When information is missing, it should indicate that the document does not say rather than inventing an answer.

🛠️ Technology Stack

Frontend

- React.js
- Vite
- CSS

Backend

- Node.js
- Express.js

AI and Document Processing

- Google Gemini API
- PDF.js
- Tesseract.js

Deployment

- Vercel – Frontend
- Render – Backend
- GitHub – Source Code

🏗️ Project Structure

RentRakshak-AI/
│
├── public/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── imageReader.js
│   ├── documentReader.js
│   └── ...
│
├── server.js
├── package.json
├── .gitignore
├── index.html
└── README.md

🚀 Run the Project Locally

1. Clone the repository

git clone https://github.com/sagilivarshini7-2008/RentRakshak-AI.git

2. Open the project folder

cd RentRakshak-AI

3. Install dependencies

npm install

4. Configure the Gemini API key

Create a ".env" file in the project root directory.

Add:

GEMINI_API_KEY=your_gemini_api_key

Replace the placeholder with your own API key.

Important: Never upload your ".env" file or expose your API key publicly.

5. Start the backend

npm run server

6. Start the frontend

Open another terminal in the same project folder:

npm run dev

Open the local Vite URL displayed in your terminal.

7. Build for production

npm run build

🌍 Live Deployment

Component| Platform
Frontend| Vercel
Backend| Render
Source Code| GitHub

Live Application:
https://rentrakshak-ai.vercel.app

GitHub Repository:
https://github.com/sagilivarshini7-2008/RentRakshak-AI

🔐 Responsible AI and Limitations

- AI-generated explanations may contain errors and should be checked against the original agreement.
- The application is designed to answer questions using the uploaded document rather than inventing missing information.
- Users should avoid uploading real personal or confidential documents for demonstrations.
- Uploaded documents should be removed when no longer needed.
- Risk warnings are indicators for further review, not legal conclusions.

🔮 Future Improvements

- Read-aloud support for users who prefer listening.
- Calendar integration for important rental deadlines.
- Comparison of different agreement versions.
- More Indian regional languages.
- Improved clause detection and evidence-based explanations.
- A simplified reading mode with shorter sentences.

⚖️ Disclaimer

RentRakshak AI is an educational document-understanding tool. It does not provide legal, financial, or professional advice.

Users should consult a qualified professional before making important legal or financial decisions.

👩‍💻 Built With Purpose

Created as a project for the AI for Local Communities hackathon track.

Problem: Rental agreements are difficult for many tenants to understand.

Solution: Use AI to explain rental terms in simple, familiar languages.

Impact: Help tenants make more informed decisions before signing rental agreements.

---

⭐ If you find this project useful, consider starring the repository!
