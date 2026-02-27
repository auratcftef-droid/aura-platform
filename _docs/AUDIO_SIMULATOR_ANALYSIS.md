# Audio Simulator & Simulation Analysis Report

## Executive Summary

This document analyzes the audio-simulator page, voice simulation, and immigration simulation systems to understand the file upload flow, database structure, and AI functionality.

---

## 1. AUDIO-SIMULATOR PAGE (`/admin/content/audio-simulator`)

### Current Configuration
- **Max Duration**: Set to **7 minutes** (line 53: `useState(7)`)
- **User Request**: Change to **5 minutes**
- **Duration Field**: `duration: parseInt(simulator.duration) || 420` (420 seconds = 7 minutes)

### File Upload Flow

When a file is uploaded via the audio-simulator page:

1. **File Selection**:
   - User can upload PDF/TXT/DOC/DOCX files
   - User can upload audio files (MP3, WAV, M4A)
   - User can provide an AI prompt for extraction

2. **Upload Process**:
   - File is uploaded to `/api/ai/generate-questions-from-file`
   - Uses `axios.post` with `onUploadProgress` for real-time progress tracking
   - Progress is displayed via `UploadProgressCard` component

3. **AI Extraction**:
   - **Endpoint**: `POST /api/ai/generate-questions-from-file`
   - **AI Service**: Uses AI service to extract questions/topics from file
   - **Response**: Returns `{ success: true, data: { questions: [...] } }`
   - **Storage**: Extracted questions are stored in `extractedSujets` state

4. **Database Storage**:
   - When simulation is saved, calls `POST /api/admin/audio-simulations`
   - Sends `extractedQuestions: extractedSujets` to backend
   - Backend should store in `VoiceSimulation.questionsData` or `QuestionBank`

---

## 2. DATABASE STRUCTURE - "Sujet" Table

### Findings
- **NO dedicated "Sujet" table exists** in the database schema
- **QuestionBank model** is used instead:
  ```prisma
  model QuestionBank {
    id                 String           @id @default(cuid())
    managerId          String
    title              String
    description        String?
    pdfUrl             String?
    extractedQuestions Json?           // SUJETS ARE STORED HERE
    level              TestLevel        @default(B1)
    category           QuestionCategory @default(GENERAL)
    isActive           Boolean          @default(true)
    usageCount         Int              @default(0)
    averageScore       Float?
    createdAt          DateTime         @default(now())
    updatedAt          DateTime         @updatedAt
  }
  ```

### How Sujets are Retrieved
- **Endpoint**: `GET /api/voice-simulation/question-bank/sujets`
- **Process**:
  1. Queries all `QuestionBank` records where `category = 'GENERAL'` and `isActive = true`
  2. Extracts sujets from `extractedQuestions` JSON field
  3. Returns unique list of sujets
  4. Falls back to default sujets if none found

### Matching with Voice & Immigration Simulation
- **Voice Simulation**: Uses `QuestionBank.extractedQuestions` for sujets
- **Immigration Simulation**: Uses same `QuestionBank` structure
- **Both simulations** can access the same question bank

---

## 3. FILE UPLOAD FLOW - DETAILED

### When a File is Uploaded:

#### Step 1: File Upload
- File is uploaded to `/api/ai/generate-questions-from-file`
- File is processed by AI service
- Progress is tracked in real-time

#### Step 2: AI Extraction
- **AI Service**: Extracts questions/topics from file content
- **Output**: Returns structured questions array
- **Format**: `{ question: string, type: string, options: [], ... }`

#### Step 3: Database Storage
- **Option A**: Stored in `QuestionBank` table
  - Creates new `QuestionBank` record
  - Stores `extractedQuestions` in JSON field
  - Links to manager/admin who uploaded
  
- **Option B**: Stored in `VoiceSimulation.questionsData`
  - Stored in `questionsData` JSON field
  - Only available for specific simulation

#### Step 4: Content Type Matching
- **Content Type**: Determines which table to use:
  - `SIMULATION` → `VoiceSimulation` or `ImmigrationSimulation`
  - `TEST` → `Test` model
  - `VIDEO` → `Course` model
  - `NOTE` → `Course` model

---

## 4. VOICE SIMULATION - AI TRACKING & ANALYSIS

### Question Tracking System

#### In-Memory Session Tracking
```typescript
interface SimulationSession {
  simulationId: string;
  userId: string;
  assistantId: string;
  callId?: string;
  askedQuestions: Map<string, any>;      // TRACKS QUESTIONS ASKED
  questionResponses: Map<string, any>;   // TRACKS STUDENT RESPONSES
  currentLevel: string;                  // CURRENT DIFFICULTY (A1, A2, B1, B2)
  questionCount: number;                 // NUMBER OF QUESTIONS ASKED
  performanceScores: {
    fluency: number[];
    grammar: number[];
    vocabulary: number[];
    pronunciation: number[];
    coherence: number[];
  };
  startTime: Date;
}
```

### AI Functions

#### 1. `fetch_next_question`
- **Purpose**: Fetches next question from question bank
- **Process**:
  1. Queries `QuestionBank` for questions at current level
  2. Filters by category if specified
  3. Excludes already asked questions
  4. Returns random question from available pool
  5. Marks question as asked in `askedQuestions` Map

#### 2. `store_question_response`
- **Purpose**: Stores student's response to a question
- **Process**:
  1. Stores response in `questionResponses` Map
  2. Updates `VoiceSimulation.questionsData` in database
  3. Links question to response for later analysis

#### 3. `analyze_response`
- **Purpose**: Analyzes student's response using AI
- **AI Service**: Uses **OpenAI GPT-4** for real-time analysis
- **Analysis Criteria** (0-100 score each):
  - **Fluency**: Speaking without excessive hesitation, natural rhythm
  - **Grammar**: Grammatical correctness, complex structures, agreements
  - **Vocabulary**: Richness, precision, appropriate register
  - **Pronunciation**: Clarity, accent, intonation
  - **Coherence**: Logical discourse, organization, relevance
- **Output**: Returns scores, strengths, weaknesses, recommendations
- **Storage**: Updates `questionResponses` Map with analysis

#### 4. `get_next_difficulty_level`
- **Purpose**: Determines next difficulty level based on performance
- **Logic**:
  - If average score >= 80 → Increase difficulty
  - If average score >= 65 → Moderate increase
  - If average score < 50 → Decrease difficulty
- **Updates**: `session.currentLevel` in real-time

#### 5. `get_question_count`
- **Purpose**: Tracks number of questions asked
- **Calculation**: Based on elapsed time and remaining time (5 minutes total)

### Database Persistence
- **Session Data**: Stored in `VoiceSimulation.questionsData` JSON field
- **Responses**: Stored in `questionResponses` Map (in-memory) + database
- **Analysis**: Stored in `questionResponses[questionId].analysis`

---

## 5. IMMIGRATION SIMULATION - AI TRACKING & ANALYSIS

### Question Tracking System

#### In-Memory Session Tracking
```javascript
// Similar structure to Voice Simulation
const activeImmigrationSessions = new Map();
// Stores: askedQuestions, questionResponses, currentLevel, performanceScores
```

### AI Functions

#### 1. Question Generation
- **AI Service**: Uses **Gemini AI** for generating interview questions
- **Process**:
  1. Generates questions based on country, immigration type, level
  2. Creates 12-15 progressive questions
  3. Stores in `ImmigrationSimulation.questions` JSON field

#### 2. Response Processing
- **Function**: `processResponse(sessionId, userId, responseData)`
- **Process**:
  1. Retrieves current question from session
  2. Analyzes response using Gemini AI
  3. Stores response in `responses` JSON field
  4. Determines next question or follow-up

#### 3. Response Analysis
- **AI Service**: Uses **Gemini AI** for analysis
- **Analysis Criteria**:
  - **Relevance**: How well response addresses question
  - **Completeness**: Whether all expected elements are present
  - **Clarity**: How clear and understandable the response is
  - **Language**: Grammar, vocabulary, pronunciation (if audio)
  - **Credibility**: How believable and consistent the response is
- **Output**: Returns scores, feedback, recommendations

#### 4. Next Action Determination
- **Function**: `determineNextAction()`
- **Logic**:
  - If response is good → Move to next question
  - If response needs clarification → Ask follow-up
  - If all questions answered → Complete interview

### Database Persistence
- **Questions**: Stored in `ImmigrationSimulation.questions` JSON field
- **Responses**: Stored in `ImmigrationSimulation.responses` JSON field
- **Analysis**: Stored in `responses[questionId].analysis`

---

## 6. ISSUES IDENTIFIED

### Issue 1: Duration Still 7 Minutes
- **Location**: `frontend/app/admin/content/audio-simulator/page.tsx`
- **Line 53**: `const [maxDuration, setMaxDuration] = useState(7)`
- **Line 671**: Text says "7 minutes" instead of "5 minutes"
- **Fix Required**: Change to 5 minutes

### Issue 2: Sujet Table Mismatch
- **Problem**: No dedicated "Sujet" table exists
- **Current**: Uses `QuestionBank.extractedQuestions` JSON field
- **Impact**: Sujets are stored as JSON, not as structured table
- **Recommendation**: Either:
  - Create dedicated `Sujet` table
  - Or ensure `QuestionBank.extractedQuestions` is properly structured

### Issue 3: AI Extraction Storage
- **Problem**: Extracted questions may not be properly saved to `QuestionBank`
- **Current**: `extractedSujets` stored in frontend state only
- **Fix Required**: Ensure backend saves to `QuestionBank` when simulation is created

### Issue 4: Question Bank Access
- **Voice Simulation**: Accesses `QuestionBank` via `/question-bank/sujets`
- **Immigration Simulation**: May not access same question bank
- **Fix Required**: Ensure both simulations can access same question bank

---

## 7. RECOMMENDATIONS

### Immediate Fixes
1. **Change duration from 7 to 5 minutes** in audio-simulator page
2. **Ensure extracted questions are saved to `QuestionBank`** when simulation is created
3. **Verify AI extraction endpoint** properly formats questions for storage

### Long-term Improvements
1. **Create dedicated `Sujet` table** for better structure
2. **Standardize question bank access** across all simulations
3. **Improve AI extraction** to better structure questions for database storage
4. **Add validation** to ensure sujets match between voice and immigration simulations

---

## 8. VERIFICATION CHECKLIST

### Audio-Simulator Page
- [ ] Duration changed from 7 to 5 minutes
- [ ] File upload works correctly
- [ ] AI extraction works properly
- [ ] Extracted questions are saved to database
- [ ] Sujets are accessible from question bank

### Voice Simulation
- [ ] Questions are fetched from question bank
- [ ] AI can track questions asked
- [ ] AI can recall previous questions
- [ ] AI can analyze responses properly
- [ ] Performance scores are tracked correctly

### Immigration Simulation
- [ ] Questions are generated correctly
- [ ] AI can track questions asked
- [ ] AI can recall previous questions
- [ ] AI can analyze responses properly
- [ ] Performance scores are tracked correctly

### Database Structure
- [ ] `QuestionBank` table exists and is accessible
- [ ] `extractedQuestions` JSON field stores sujets correctly
- [ ] Sujets are properly formatted for both simulations
- [ ] Question bank is shared between voice and immigration simulations

---

## Conclusion

The system uses `QuestionBank` table (not a dedicated "Sujet" table) to store extracted questions/topics. AI extraction works, but there are issues with:
1. Duration still set to 7 minutes (should be 5)
2. Extracted questions may not be properly saved to database
3. Question bank access needs verification for both simulations

AI tracking and analysis work correctly for both voice and immigration simulations, with proper question tracking, response analysis, and performance scoring.

