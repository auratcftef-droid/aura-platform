# Test Category Restructure - Deep Analysis & Implementation Plan

## Current Understanding

### Current Category Structure:
- **GRAMMAR** - MCQ/Fill-in-blank based on passages
- **VOCABULARY** - MCQ/Fill-in-blank based on passages  
- **READING** - Reading comprehension with passages
- **LISTENING** - Audio/video comprehension
- **WRITING** - Free-text writing
- **ORAL** - Speaking/audio recording

### User's Required Structure:

#### 1. **EXPRESSION ÉCRITE** = **VOCABULAIRE + GRAMMAIRE** (Combined)
- **Purpose:** Test vocabulary and grammar through **writing**
- **Format:** Students write **articles, essays, letters**
- **Requirements:**
  - Based on passages/documents (long passages or entire PDF)
  - Word count limits (min/max words)
  - Questions answered based on passages
  - AI evaluates vocabulary and grammar usage in written text

#### 2. **COMPRÉHENSION ÉCRITE** (Reading Comprehension)
- **Purpose:** Test reading comprehension
- **Format:** Students read long passages or entire PDF, then answer **comprehensive MCQs**
- **Requirements:**
  - Long passages (several paragraphs) OR entire PDF
  - "Next" button for pagination if passage is too long
  - MCQ questions based on passage
  - Passage displayed in left pane, questions in right pane

#### 3. **COMPRÉHENSION ORALE** (Listening)
- **Current:** Already implemented
- **No changes needed**

#### 4. **EXPRESSION ORALE** (Speaking)
- **Current:** Already implemented
- **No changes needed**

---

## Deep Analysis

### A. EXPRESSION ÉCRITE (Vocabulaire + Grammaire)

#### Current State:
- Vocabulaire and Grammaire are separate categories
- They use MCQ/fill-in-blank questions
- Passage is stored separately

#### Required State:
- **Combined category:** "Expression Écrite" = Vocabulaire + Grammaire
- **Question Type:** Writing (essay/article/letter)
- **Input:** Long passage or entire PDF
- **Output:** Student writes long text (article/essay/letter)
- **Evaluation:** AI evaluates vocabulary and grammar in the written text
- **Word Limits:** Min and max word count enforced

#### Key Changes Needed:
1. **Category Mapping:**
   - Frontend: "vocabulary" and "grammar" → Both map to "WRITING" in backend
   - OR create new combined category "EXPRESSION_ECRITE"
   - Update UI to show "Expression Écrite" as single category

2. **Question Generation:**
   - AI generates **writing prompts** (not MCQ)
   - Prompts: "Écrivez un article sur...", "Rédigez une lettre à...", "Composez un essai sur..."
   - Based on passage/document content
   - Include word count requirements in prompt

3. **Test-Taking Interface:**
   - Display passage/document in left pane
   - Large text area in right pane for writing
   - Word count display with limits
   - Real-time word count validation
   - Timer enforced

4. **AI Evaluation:**
   - Evaluate vocabulary richness and accuracy
   - Evaluate grammar correctness
   - Evaluate structure and coherence
   - Provide expert-level feedback like master class university teacher

---

### B. COMPRÉHENSION ÉCRITE (Reading Comprehension)

#### Current State:
- Uses `question.passage` field (short passages, 100-300 words)
- Questions are MCQ
- Passage displayed in left pane

#### Required State:
- **Long passages:** Several paragraphs (500-2000+ words)
- **OR entire PDF:** Full document displayed
- **Pagination:** "Next" button if passage is too long
- **Questions:** Comprehensive MCQs based on entire passage/PDF

#### Key Changes Needed:
1. **Passage Length:**
   - AI generates longer passages (500-2000+ words)
   - OR uses entire PDF content as passage
   - Store in `question.passage` or `test.fileUrl`

2. **PDF Support:**
   - Upload PDF at test level (not just question level)
   - Display PDF in iframe/viewer
   - Students can scroll through PDF
   - Questions reference specific sections

3. **Pagination:**
   - If passage > 1000 words, split into pages
   - "Previous" and "Next" buttons
   - Show "Page X of Y"
   - Maintain scroll position

4. **Question Generation:**
   - AI generates comprehensive MCQs
   - Questions test understanding of entire passage
   - Questions reference specific paragraphs/sections

---

## Implementation Requirements

### Database Schema Changes:

1. **TestQuestion Model:**
   ```prisma
   model TestQuestion {
     // ... existing fields
     passage        String?              // Long passage or PDF content
     fileUrl        String?              // PDF URL for entire document
     minWords       Int?                 // Minimum word count (for Expression Écrite)
     maxWords       Int?                 // Maximum word count (for Expression Écrite)
     writingType    String?              // "article", "essay", "letter" (for Expression Écrite)
   }
   ```

2. **Test Model:**
   ```prisma
   model Test {
     // ... existing fields
     fileUrl        String?              // PDF URL for entire document (Compréhension Écrite)
   }
   ```

### Frontend Changes:

1. **Admin Questionnaire Page:**
   - Update category dropdown: Combine "Vocabulaire" and "Grammaire" into "Expression Écrite"
   - Add word count settings (min/max) for Expression Écrite
   - Add writing type selector (article/essay/letter)
   - For Compréhension Écrite: Option to use entire PDF or generate long passage

2. **Test-Taking Page:**
   - **Expression Écrite:**
     - Large text area with word count display
     - Real-time word count validation
     - Show min/max limits
     - Display passage/document in left pane
   
   - **Compréhension Écrite:**
     - PDF viewer for entire documents
     - Pagination for long passages
     - Scrollable passage area
     - MCQ questions in right pane

### Backend Changes:

1. **AI Service:**
   - Update `getVocabularyGrammarPrompt()` → `getExpressionEcritePrompt()`
   - Generate writing prompts (articles, essays, letters)
   - Include word count requirements
   - Generate long passages for Compréhension Écrite (500-2000+ words)

2. **AI Evaluation Service:**
   - Enhance `evaluateWriting()` for Expression Écrite
   - Expert-level evaluation like master class university teacher
   - Evaluate vocabulary richness, grammar accuracy, structure
   - Provide detailed, constructive feedback

3. **Test Service:**
   - Support PDF upload at test level
   - Store fileUrl in Test model
   - Pass fileUrl to questions

---

## Task List

### Phase 1: Database & Schema
1. ✅ Add `minWords`, `maxWords`, `writingType` to TestQuestion schema
2. ✅ Add `fileUrl` to Test model (for PDF documents)
3. ✅ Run database migration

### Phase 2: Category Mapping
4. ✅ Update category mapping: Vocabulaire + Grammaire → Expression Écrite
5. ✅ Update admin questionnaire page UI
6. ✅ Update backend category enum handling

### Phase 3: Admin Questionnaire Page
7. ✅ Add word count settings for Expression Écrite
8. ✅ Add writing type selector (article/essay/letter)
9. ✅ Update AI generation for Expression Écrite (writing prompts)
10. ✅ Update AI generation for Compréhension Écrite (long passages)
11. ✅ Add PDF upload option for Compréhension Écrite (entire document)

### Phase 4: Test-Taking Page
12. ✅ Add PDF viewer component for Compréhension Écrite
13. ✅ Implement pagination for long passages
14. ✅ Add word count display and validation for Expression Écrite
15. ✅ Update UI for Expression Écrite (large text area)
16. ✅ Ensure time limits are strictly enforced

### Phase 5: AI Evaluation
17. ✅ Enhance Expression Écrite evaluation (vocabulary + grammar)
18. ✅ Expert-level feedback like master class university teacher
19. ✅ Update Compréhension Écrite evaluation

### Phase 6: Testing & Verification
20. ✅ Test all categories end-to-end
21. ✅ Verify word count limits work
22. ✅ Verify PDF display works
23. ✅ Verify pagination works
24. ✅ Verify time limits are enforced
25. ✅ Verify AI evaluation quality

---

## AI Evaluation Requirements

### Expression Écrite (Master Class University Teacher Level):

**Evaluation Criteria:**
1. **Vocabulary (0-100):**
   - Richness and variety
   - Appropriate word choice
   - Register (formal/informal)
   - Precision and nuance

2. **Grammar (0-100):**
   - Conjugation accuracy
   - Agreement (gender, number)
   - Syntax structure
   - Tense usage
   - Mode (indicative/subjunctive/conditional)

3. **Structure (0-100):**
   - Introduction, body, conclusion
   - Paragraph organization
   - Coherence and cohesion
   - Logical flow

4. **Content (0-100):**
   - Relevance to prompt
   - Development of ideas
   - Argumentation
   - Originality

**Feedback Format:**
- 3-5 detailed comments (not full rewrite)
- Identify specific strengths
- Identify specific weaknesses
- Suggest improvements
- Provide examples when helpful
- Professional, constructive tone

---

## Technical Implementation Notes

### Word Count Validation:
```typescript
const wordCount = text.split(/\s+/).filter(w => w.length > 0).length
if (wordCount < minWords) {
  // Show warning: "Minimum X words required"
}
if (wordCount > maxWords) {
  // Prevent submission or show warning
}
```

### PDF Display:
- Use iframe for PDF viewer
- Or use PDF.js library
- Support scrolling
- Maintain position when switching questions

### Pagination:
- Split passage into chunks (e.g., 1000 words per page)
- Store current page in state
- "Previous" and "Next" buttons
- Show progress: "Page 2 of 5"

### Time Limits:
- Strict enforcement
- Auto-submit when time expires
- Warning at 10%, 5%, 1% remaining
- Disable all inputs when time expires

---

## Success Criteria

✅ Expression Écrite:
- Students can write articles/essays/letters
- Word count limits enforced
- Based on passages/documents
- AI evaluates like master class university teacher

✅ Compréhension Écrite:
- Long passages or entire PDF displayed
- Pagination works for long passages
- Comprehensive MCQs
- Questions based on entire passage/PDF

✅ Time Limits:
- Strictly enforced for all categories
- Auto-submit on expiry
- Warnings displayed

✅ AI Quality:
- Questions are robust and TCF/TEF aligned
- Evaluation is expert-level
- Feedback is constructive and detailed

