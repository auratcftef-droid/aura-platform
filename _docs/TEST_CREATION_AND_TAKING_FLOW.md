# Test Creation and Taking Flow - Complete Documentation

## Overview
This document explains the complete flow for creating and taking tests in each category on the AURA Learning Platform, aligned with TCF/TEF standards.

---

## 1. TEST CREATION FLOW (`/admin/content/questionnaire`)

### General Setup (All Categories)
1. **Admin navigates to** `/admin/content/questionnaire`
2. **Fills basic information:**
   - Title
   - Description
   - Level (A1-C2) - Multi-select available
   - Subscription tier (FREE, ESSENTIAL, PREMIUM, PRO)
   - Duration (in minutes)
   - Category (Grammar, Vocabulary, Listening, Reading, Writing, Oral)
   - Instructions

3. **Selects difficulty level:**
   - Easy: Basic vocabulary, fundamental concepts
   - Medium: Intermediate vocabulary, rule application
   - Hard: Advanced vocabulary, analysis and synthesis
   - Expert: Specialized vocabulary, critical thinking

---

## 2. CATEGORY-SPECIFIC CREATION FLOWS

### A. VOCABULAIRE (Vocabulary) & GRAMMAIRE (Grammar)

#### Creation Flow:
1. **Upload PDF file** containing vocabulary/grammar content
2. **PDF is processed:**
   - Text extracted using `pdf-parse`
   - Content stored in `extractedPdfContent` state
3. **AI Generation:**
   - Calls `/ai/generate-questions` endpoint
   - Uses `getVocabularyGrammarPrompt()` method
   - **AI Prompt includes:**
     - TCF/TEF format requirements (MCQ with 4 options)
     - Difficulty-specific instructions
     - Passage extraction (100-300 words)
     - Question types: MCQ, fill-in-the-blank
   - **AI generates:**
     - Passage (separate from question text)
     - Questions based on passage
     - 4 options per MCQ
     - Correct answer index
     - Explanations
4. **Questions displayed** in editor for review/editing
5. **Admin can:**
   - Edit questions manually
   - Add more questions
   - Remove questions
   - Adjust points
6. **Save:**
   - Questions saved to database with `passage` field
   - Test becomes available to students

#### Student Taking Flow:
1. **Student accesses test** from `/tests` page
2. **Test interface shows:**
   - **Left pane:** Reading passage (from `question.passage`)
   - **Right pane:** Question text and options
3. **Student answers:**
   - MCQ: Selects option (A, B, C, D)
   - Fill-in-blank: Types answer
4. **On submission:**
   - AI evaluates using `evaluateVocabulary()` or `evaluateGrammar()`
   - Checks semantic correctness, context, lexical accuracy
   - Provides 3 short comments (not full corrections)
   - Score calculated (0-100% of points)

---

### B. COMPRÉHENSION ORALE (Listening Comprehension)

#### Creation Flow:
1. **Upload audio/video file:**
   - Audio: MP3, WAV, M4A
   - Video: MP4, MOV, AVI
2. **File uploaded to Cloudinary:**
   - Returns `audioUrl` or `videoUrl`
3. **AI Generation:**
   - Calls `/ai/generate-questions-from-media` endpoint
   - Uses `getListeningComprehensionPrompt()` method
   - **AI Prompt includes:**
     - TCF/TEF listening format
     - Question types: MCQ, True/False, Short answer
     - Focus on: details, main ideas, context, tone
   - **AI generates questions** based on audio/video content
4. **Questions include:**
   - `audioUrl` or `videoUrl` field
   - Passage (transcription or context)
   - Questions testing comprehension
5. **Save to database**

#### Student Taking Flow:
1. **Test interface shows:**
   - **Left pane:** Audio/video player + passage
   - **Right pane:** Question
2. **Media playback:**
   - **ONE-TIME PLAY ONLY** (enforced by `audioPlayed`/`videoPlayed` state)
   - Warning shown after playback: "Vous avez déjà écouté cet enregistrement"
   - No rewind/pause allowed (TCF/TEF standard)
3. **Student listens and answers**
4. **On submission:**
   - AI evaluates using `evaluateListeningComprehension()`
   - Checks comprehension accuracy
   - Provides feedback on understanding

---

### C. COMPRÉHENSION ÉCRITE (Reading Comprehension)

#### Creation Flow:
1. **Upload PDF file** with reading passage
2. **PDF processed:**
   - Text extracted
   - Content stored
3. **AI Generation:**
   - Calls `/ai/generate-questions` with `category: "reading"`
   - Uses `getReadingComprehensionPrompt()` method
   - **AI Prompt includes:**
     - Passage extraction (100-300 words)
     - TCF/TEF format: MCQ, True/False, Short answer
     - Focus on: text analysis, inference, structure
   - **AI generates:**
     - Passage (stored in `question.passage`)
     - Questions (stored in `question.questionText`)
     - **CRITICAL:** Passage and questions are SEPARATE
4. **Save to database**

#### Student Taking Flow:
1. **Test interface shows:**
   - **Left pane:** Reading passage (from `question.passage`)
   - **Right pane:** Question text (from `question.questionText`)
2. **Student reads passage and answers questions**
3. **On submission:**
   - AI evaluates using `evaluateReadingComprehension()`
   - Checks text analysis, inference, comprehension
   - Provides feedback

---

### D. EXPRESSION ÉCRITE (Writing)

#### Creation Flow:
1. **Upload PDF file** (optional - for prompts/examples)
2. **Admin can:**
   - Manually add writing prompts
   - Or use AI to generate prompts from PDF
3. **AI Generation:**
   - Calls `/ai/generate-questions` with `category: "writing"`
   - Generates writing prompts/topics
4. **Questions saved** with `type: "writing"` or `type: "essay"`

#### Student Taking Flow:
1. **Test interface shows:**
   - Writing prompt/question
   - Text area for free-text answer
2. **Student writes response** (no word limit enforced in UI, but backend may have limits)
3. **On submission:**
   - AI evaluates using `evaluateWriting()` method
   - **Evaluation criteria:**
     - Grammar (0-100)
     - Spelling (0-100)
     - Structure (0-100)
     - Prompt adherence (0-100)
   - **AI provides:**
     - Overall score (weighted average)
     - 3 short comments (NOT full text rewrite)
     - Identifies strengths and improvements
   - **Format:** "Bon choix !" or "Attention au temps verbal."

---

### E. EXPRESSION ORALE (Speaking)

#### Creation Flow:
1. **Upload PDF file** containing "sujets" (topics) for oral expression
2. **PDF processed:**
   - Calls `/ai/extract-sujets-from-pdf` endpoint
   - Extracts speaking topics from PDF
3. **Sujets displayed** in checklist
4. **Admin selects sujets** to use
5. **If no manual questions added:**
   - Selected sujets automatically converted to questions
   - Each sujet becomes a question with `type: "oral"`
6. **Additional settings:**
   - Voice selection (random/male/female)
   - Max duration (default: 3 minutes)
7. **Save to database**

#### Student Taking Flow:
1. **Test interface shows:**
   - **Purple highlighted box** with sujet/topic
   - Audio recorder component
   - Max duration indicator
2. **Student records audio:**
   - Uses `AudioRecorder` component
   - Records in WebM format
   - Max duration enforced
3. **On recording complete:**
   - Audio uploaded to Cloudinary
   - Audio transcribed using AI (`/ai/transcription`)
   - Transcription stored as answer
   - Audio URL stored: `transcription|AUDIO_URL:url`
4. **On submission:**
   - AI evaluates using `evaluateSpeaking()` method
   - **Evaluation criteria (TCF/TEF standards):**
     - Pronunciation (0-100) - 25% weight
     - Grammar (0-100) - 25% weight
     - Fluency (0-100) - 20% weight
     - Vocabulary (0-100) - 15% weight
     - Relevance (0-100) - 15% weight
   - **AI provides:**
     - Overall score (weighted average)
     - Detailed evaluation per criterion
     - 3 short comments
     - Strengths and improvements
     - Overall level assessment (A1-C2)

---

## 3. AI QUESTION GENERATION CAPABILITIES

### ✅ **YES - AI Can Generate Strong & Robust Questions**

#### Strengths:
1. **TCF/TEF Format Compliance:**
   - MCQ with exactly 4 options
   - True/False questions
   - Short-answer questions
   - Passage-based questions (for Reading/Vocabulary/Grammar)

2. **Difficulty Levels Working:**
   - **Easy:** Basic vocabulary, simple concepts
   - **Medium:** Intermediate vocabulary, rule application
   - **Hard:** Advanced vocabulary, analysis required
   - **Expert:** Specialized vocabulary, critical thinking

3. **Category-Specific Prompts:**
   - `getVocabularyGrammarPrompt()` - For Vocab/Grammar
   - `getListeningComprehensionPrompt()` - For Listening
   - `getReadingComprehensionPrompt()` - For Reading
   - Standard prompts for Writing/Oral

4. **Batch Generation:**
   - For large question counts (80+), generates in batches of 25
   - Ensures quality and avoids token limits

5. **Passage Separation:**
   - For Vocabulary/Grammar/Reading, passage is extracted separately
   - Questions are generated based on passage
   - Ensures passage ≠ question (critical fix implemented)

---

## 4. AI EVALUATION CAPABILITIES

### ✅ **YES - AI Can Correct Like an Expert**

#### Evaluation Methods:

1. **Multiple Choice / True-False:**
   - Simple comparison: `String(userAnswer) === String(correctAnswer)`
   - Immediate feedback

2. **Vocabulary Evaluation:**
   - **Checks:**
     - Semantic correctness (word meaning in context)
     - Contextual fit (collocations, prepositions)
     - Lexical accuracy (word family, grammatical category)
   - **Provides:** 3 short comments, identifies error type

3. **Grammar Evaluation:**
   - **Checks:**
     - Conjugation correctness
     - Agreement (gender, number)
     - Syntax structure
     - Tense usage
   - **Provides:** Specific grammar feedback

4. **Reading Comprehension:**
   - **Checks:**
     - Text analysis accuracy
     - Inference correctness
     - Structure understanding
   - **Provides:** Comprehension feedback

5. **Listening Comprehension:**
   - **Checks:**
     - Detail accuracy
     - Main idea understanding
     - Context comprehension
   - **Provides:** Listening feedback

6. **Writing Evaluation (Expression Écrite):**
   - **Comprehensive evaluation:**
     - Grammar (0-100)
     - Spelling (0-100)
     - Structure (0-100)
     - Prompt adherence (0-100)
   - **Weighted score:** (Grammar×0.3) + (Spelling×0.2) + (Structure×0.3) + (Adherence×0.2)
   - **Provides:** 3 short comments, NOT full rewrite

7. **Speaking Evaluation (Expression Orale):**
   - **Comprehensive evaluation:**
     - Pronunciation (0-100) - 25%
     - Grammar (0-100) - 25%
     - Fluency (0-100) - 20%
     - Vocabulary (0-100) - 15%
     - Relevance (0-100) - 15%
   - **Weighted score:** Calculated from all criteria
   - **Provides:**
     - Detailed per-criterion feedback
     - Overall level assessment (A1-C2)
     - 3 short comments
     - Strengths and improvements

---

## 5. KEY FEATURES & IMPROVEMENTS

### ✅ **Fixed Issues:**
1. **Passage ≠ Question:** Passage is now stored separately in `question.passage`
2. **One-time media playback:** Enforced for Listening tests
3. **TCF/TEF format compliance:** All questions follow official formats
4. **Difficulty levels:** Properly implemented and working
5. **AI evaluation:** Expert-level evaluation for all categories

### ✅ **Current Capabilities:**
- ✅ Strong question generation aligned with TCF/TEF
- ✅ Difficulty levels working correctly
- ✅ Expert-level AI evaluation with detailed feedback
- ✅ Category-specific evaluation logic
- ✅ Proper passage/question separation
- ✅ Audio/video support for Listening
- ✅ Audio recording for Speaking
- ✅ Free-text evaluation for Writing

---

## 6. TECHNICAL IMPLEMENTATION

### Backend Services:
- `AIService.generateQuestions()` - Question generation
- `AIEvaluationService.evaluateAnswer()` - Answer evaluation
- `testManagementService.evaluateAnswer()` - Test submission handler

### Frontend Components:
- `/admin/content/questionnaire` - Test creation page
- `/tests/take/[testId]` - Test taking page
- `AudioRecorder` - For Expression Orale

### Database Schema:
- `Test` model - Stores test metadata
- `TestQuestion` model - Stores questions with `passage` field
- `TestSubmission` model - Stores student answers and scores

---

## CONCLUSION

**YES** - The AI can:
1. ✅ Generate strong, robust questions aligned with TCF/TEF standards
2. ✅ Handle difficulty levels correctly (Easy → Expert)
3. ✅ Evaluate tests like an expert with detailed, category-specific feedback
4. ✅ Provide proper comments (3 short comments, not full rewrites)
5. ✅ Support all 6 test categories with specialized logic

The system is production-ready and follows TCF/TEF standards throughout.

