# Expression Orale (Speaking) - Complete Flow Explanation

## Overview
Expression Orale allows students to record audio responses to speaking topics (sujets) and receive expert-level AI evaluation based on TCF/TEF standards.

---

## 1. ADMIN CREATION FLOW

### Step 1: Admin Creates Expression Orale Test
**Location:** `/admin/content/questionnaire`

1. **Select Category:** Choose "Expression orale" from dropdown
2. **Upload PDF with Sujets:**
   - Upload a PDF file containing speaking topics (sujets)
   - PDF is processed via `/ai/extract-sujets-from-pdf` endpoint
   - AI extracts topics from the PDF

3. **Select Sujets:**
   - Extracted sujets appear in a checklist
   - Admin selects which sujets to use for the test
   - Each sujet becomes a question

4. **Configure Settings:**
   - **Voice Selection:** Random, Male, or Female (for future voice simulation)
   - **Max Duration:** Default 3 minutes (configurable)

5. **Generate Questions:**
   - If no manual questions added, selected sujets are automatically converted to questions
   - Each sujet becomes a question with:
     - `type: "oral"`
     - `questionText: sujet`
     - `points: 10`
     - `options: []`
     - `correctAnswer: ""`

6. **Save Test:**
   - Test is saved to database with category `ORAL`
   - Questions are stored with `type: "oral"`

---

## 2. STUDENT TAKING FLOW

### Step 1: Student Accesses Test
**Location:** `/tests/take/[testId]`

1. **Test Interface:**
   - Left pane: Shows test information
   - Right pane: Shows question and recording interface

### Step 2: Question Display
**When test category is `ORAL`:**

1. **Question Prompt Section:**
   - Purple highlighted box displays:
     - Title: "📝 Sujet d'Expression Orale:"
     - The sujet/topic text (from `question.questionText`)
     - Instruction: "Enregistrez votre réponse audio sur ce sujet. Votre réponse sera évaluée par un expert selon les critères TCF/TEF."

2. **Audio Recorder Component:**
   - Purple container with:
     - Icon: 🎤 Expression Orale - Enregistrez votre réponse
     - Max duration indicator (from test duration or default 5 minutes)
     - `AudioRecorder` component

### Step 3: Student Records Audio

**AudioRecorder Component Functionality:**

1. **Start Recording:**
   - Student clicks "Record" button
   - Browser requests microphone permission
   - Recording starts using `MediaRecorder` API
   - Timer counts up (max duration enforced)

2. **During Recording:**
   - Timer displays elapsed time
   - Visual indicator shows recording status
   - Max duration automatically stops recording

3. **Stop Recording:**
   - Student clicks "Stop" button
   - Recording stops
   - Audio blob is created (WebM format)

### Step 4: Audio Processing (Automatic)

**When recording completes (`onRecordingComplete` callback):**

1. **Upload Audio to Cloudinary:**
   ```typescript
   const formData = new FormData();
   formData.append('file', blob, 'recording.webm');
   formData.append('category', 'TEST');
   formData.append('title', `Expression_Orale_${currentQuestion.id}`);
   
   const uploadResponse = await apiClient.post('/upload', formData);
   const audioUrl = uploadResponse.data.url; // Cloudinary URL
   ```

2. **Transcribe Audio Using AI:**
   ```typescript
   const transcriptionResponse = await apiClient.post('/ai/transcription', {
     videoUrl: audioUrl,
     lessonTitle: currentQuestion.questionText || 'Expression Orale',
     courseTitle: test.title
   });
   
   const transcription = transcriptionResponse.data.transcription;
   ```

3. **Store Answer:**
   - Format: `"transcription|AUDIO_URL:audioUrl"`
   - Example: `"Bonjour, je vais parler de...|AUDIO_URL:https://cloudinary.com/audio.webm"`
   - Stored in `answers[currentQuestion.id]`

4. **Display Transcription:**
   - Transcription appears below recorder
   - Shows what was transcribed from audio

### Step 5: Submit Test

**When student submits test:**

1. **Answer Format:**
   - Answer stored as: `"transcription|AUDIO_URL:url"`
   - Backend receives this format

2. **AI Evaluation:**
   - Backend calls `AIEvaluationService.evaluateAnswer()`
   - Routes to `evaluateSpeaking()` method
   - Extracts transcription and audio URL from answer

---

## 3. AI EVALUATION FLOW

### Step 1: Parse Answer
**Location:** `frontend/backend/src/services/aiEvaluationService.ts`

```typescript
// Extract transcription and audio URL
if (userAnswer.includes('|AUDIO_URL:')) {
  const parts = userAnswer.split('|AUDIO_URL:');
  transcription = parts[0]; // "Bonjour, je vais parler de..."
  audioUrl = parts[1];      // "https://cloudinary.com/audio.webm"
}
```

### Step 2: Generate Evaluation Prompt
**Method:** `getSpeakingEvaluationPrompt()`

**Evaluation Criteria (TCF/TEF Standards):**

1. **PRONONCIATION (0-100) - 25% weight:**
   - Clarté de l'articulation
   - Accent et intonation
   - Respect des règles phonétiques françaises
   - Compréhensibilité globale

2. **GRAMMAIRE (0-100) - 25% weight:**
   - Correction grammaticale
   - Utilisation appropriée des temps verbaux
   - Accords (genre, nombre)
   - Structures syntaxiques

3. **FLUIDITÉ (0-100) - 20% weight:**
   - Débit de parole naturel
   - Absence d'hésitations excessives
   - Utilisation de connecteurs logiques
   - Cohérence du discours

4. **VOCABULAIRE (0-100) - 15% weight:**
   - Richesse lexicale
   - Précision du vocabulaire
   - Registre de langue approprié
   - Variété des expressions

5. **PERTINENCE (0-100) - 15% weight:**
   - Réponse à la question posée
   - Respect du sujet
   - Développement des idées
   - Communication efficace

### Step 3: Calculate Score
**Weighted Average:**
```
Score global = (Prononciation × 0.25) + 
                (Grammaire × 0.25) + 
                (Fluidité × 0.20) + 
                (Vocabulaire × 0.15) + 
                (Pertinence × 0.15)
```

**Convert to Points:**
```
Score = (Score global / 100) × maxPoints
```

### Step 4: Generate Feedback
**AI provides:**
- Overall score (0 to maxPoints)
- Global feedback (2-3 sentences)
- 3 short comments (max 50 words each)
- Detailed evaluation per criterion
- Overall level assessment (A1-C2)
- Strengths and improvements

**Example Response:**
```json
{
  "isCorrect": true,
  "score": 8,
  "maxScore": 10,
  "feedback": "Votre réponse démontre une bonne maîtrise du français avec quelques points à améliorer.",
  "comments": [
    "✅ Bonne prononciation et articulation claire",
    "💡 Attention aux accords de genre et nombre",
    "✅ Utilisation appropriée du vocabulaire"
  ],
  "detailedEvaluation": {
    "pronunciation": { "score": 85, "feedback": "..." },
    "grammar": { "score": 70, "feedback": "...", "errors": ["..."], },
    "fluency": { "score": 75, "feedback": "...", "wordsPerMinute": 120 },
    "vocabulary": { "score": 80, "feedback": "...", "level": "B1" },
    "relevance": { "score": 85, "feedback": "..." }
  },
  "overallLevel": "B1",
  "strengths": ["Prononciation claire", "Vocabulaire approprié"],
  "improvements": ["Accords grammaticaux", "Fluidité à améliorer"]
}
```

---

## 4. COMPLETE FLOW DIAGRAM

```
ADMIN SIDE:
1. Upload PDF with sujets
   ↓
2. AI extracts sujets from PDF
   ↓
3. Admin selects sujets
   ↓
4. Sujets converted to questions (type: "oral")
   ↓
5. Test saved to database

STUDENT SIDE:
1. Student opens test
   ↓
2. Sees sujet in purple box
   ↓
3. Clicks "Record" button
   ↓
4. Records audio (max duration enforced)
   ↓
5. Stops recording
   ↓
6. Audio uploaded to Cloudinary
   ↓
7. Audio transcribed by AI
   ↓
8. Answer stored: "transcription|AUDIO_URL:url"
   ↓
9. Student submits test

BACKEND EVALUATION:
1. Receives answer: "transcription|AUDIO_URL:url"
   ↓
2. Extracts transcription and audio URL
   ↓
3. Calls AIEvaluationService.evaluateSpeaking()
   ↓
4. AI evaluates on 5 criteria (TCF/TEF standards)
   ↓
5. Calculates weighted score
   ↓
6. Generates expert feedback
   ↓
7. Returns evaluation result
   ↓
8. Student sees results with detailed feedback
```

---

## 5. KEY TECHNICAL DETAILS

### Audio Format:
- **Recording:** WebM format (browser native)
- **Storage:** Cloudinary (converted to MP3/WAV)
- **Max Duration:** Configurable (default: 5 minutes)

### Answer Storage Format:
```
"transcription_text|AUDIO_URL:https://cloudinary.com/path/to/audio.webm"
```

### Evaluation Criteria Weights:
- Pronunciation: 25%
- Grammar: 25%
- Fluency: 20%
- Vocabulary: 15%
- Relevance: 15%

### TCF/TEF Compliance:
- Follows official TCF/TEF evaluation standards
- Expert-level feedback similar to real examiners
- Comprehensive per-criterion evaluation
- Level assessment (A1-C2)

---

## 6. UI COMPONENTS

### Question Display:
- **Purple highlighted box** with sujet
- **AudioRecorder component** with:
  - Record/Stop buttons
  - Timer display
  - Max duration indicator
  - Transcription preview

### After Recording:
- Transcription displayed below recorder
- Answer stored automatically
- Ready for submission

---

## 7. ERROR HANDLING

1. **Microphone Permission Denied:**
   - Alert shown: "Unable to access microphone"
   - Student must grant permission

2. **Upload Failure:**
   - Error logged to console
   - Student can retry recording

3. **Transcription Failure:**
   - Falls back to empty transcription
   - Evaluation still proceeds with audio URL

4. **Evaluation Failure:**
   - Falls back to generic evaluation
   - Basic score calculated

---

## 8. TESTING CHECKLIST

### Admin Side:
- [ ] Upload PDF with sujets
- [ ] Verify sujets extraction
- [ ] Select sujets
- [ ] Verify questions created
- [ ] Save test successfully

### Student Side:
- [ ] Test displays with purple sujet box
- [ ] AudioRecorder component appears
- [ ] Can start recording
- [ ] Timer works correctly
- [ ] Max duration enforced
- [ ] Can stop recording
- [ ] Audio uploads to Cloudinary
- [ ] Transcription appears
- [ ] Answer stored correctly
- [ ] Can submit test

### Evaluation:
- [ ] Answer format correct: "transcription|AUDIO_URL:url"
- [ ] AI evaluation called
- [ ] Score calculated correctly
- [ ] Feedback generated
- [ ] Results displayed to student

