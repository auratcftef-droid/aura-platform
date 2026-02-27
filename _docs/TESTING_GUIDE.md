# Complete Testing Guide - Expression Écrite & Compréhension Écrite Implementation

## ✅ All Tasks Completed

### 1. Database Schema ✅
- `minWords`, `maxWords`, `writingType` added to `TestQuestion`
- `fileUrl` added to `Test` model
- Migration applied

### 2. Category Restructuring ✅
- Vocabulaire + Grammaire → Expression Écrite
- All mappings updated

### 3. Admin Questionnaire Page ✅
- Word count settings
- Writing type selector
- All conditionals updated

### 4. AI Service ✅
- Expression Écrite prompts
- Long passage prompts (500-2000+ words)

### 5. Test-Taking Page ✅
- PDF viewer
- Pagination for long passages
- Word count validation
- Expression Écrite UI

### 6. Backend Services ✅
- All new fields saved
- Evaluation enhanced

---

## 🧪 TESTING PROCEDURES

### Test 1: Expression Écrite Creation

**Steps:**
1. Go to `/admin/content/questionnaire`
2. Select category: "Expression écrite (Vocabulaire + Grammaire)"
3. Upload a PDF file (article, essay, or document)
4. Set word count limits:
   - Min words: 150
   - Max words: 300
5. Select writing type: "essay" (or "article" or "letter")
6. Click "Générer des Questions avec l'IA"
7. Verify questions are generated with:
   - Long passages (200-800 words)
   - Writing prompts
   - Word count limits included

**Expected Result:**
- Questions created with `type: "essay"`
- `minWords: 150`, `maxWords: 300`
- `writingType: "essay"`
- `passage` field contains long context (200-800 words)

---

### Test 2: Expression Écrite Taking

**Steps:**
1. Go to `/tests` page
2. Find an Expression Écrite test (category: WRITING)
3. Click "Commencer"
4. Verify:
   - Purple box shows sujet
   - Passage displayed (if available)
   - Writing type indicator shown
   - Large text area (min-h-96)
   - Word count display with limits
5. Type answer:
   - Less than min words → Orange warning
   - Within range → Green checkmark
   - More than max words → Red warning
6. Submit test

**Expected Result:**
- Word count validation works
- Submission blocked if outside limits
- AI evaluation provides expert feedback

---

### Test 3: Compréhension Écrite with Long Passages

**Steps:**
1. Create test with category: "Compréhension écrite"
2. Upload PDF with long text (500-2000+ words)
3. Generate questions
4. Verify:
   - Passage is long (500-2000+ words)
   - Questions are separate from passage
5. Student takes test:
   - Passage displayed with pagination
   - "Page X sur Y" indicator
   - Next/Previous buttons work
   - Questions on right pane

**Expected Result:**
- Long passages paginated correctly
- 1000 words per page
- Navigation works smoothly

---

### Test 4: Compréhension Écrite with PDF

**Steps:**
1. Create test with category: "Compréhension écrite"
2. Upload PDF file (entire document)
3. Save test with `fileUrl`
4. Student takes test:
   - PDF viewer appears in left pane
   - iframe displays PDF
   - Questions on right pane

**Expected Result:**
- PDF displays correctly
- Can scroll through document
- Questions reference PDF content

---

### Test 5: Expression Orale Flow

**Steps:**
1. **Admin Creation:**
   - Select "Expression orale"
   - Upload PDF with sujets
   - Select sujets
   - Save test

2. **Student Taking:**
   - Open test
   - See purple box with sujet
   - Click "Record" button
   - Grant microphone permission
   - Record audio (speak in French)
   - Stop recording
   - Wait for upload and transcription
   - Verify transcription appears
   - Submit test

3. **Verification:**
   - Check answer format: `"transcription|AUDIO_URL:url"`
   - Verify AI evaluation called
   - Check results show:
     - Overall score
     - 5 criteria scores (Pronunciation, Grammar, Fluency, Vocabulary, Relevance)
     - 3 short comments
     - Strengths and improvements

**Expected Result:**
- Complete flow works end-to-end
- Audio recorded and uploaded
- Transcription accurate
- Evaluation provides expert feedback

---

### Test 6: Time Limit Enforcement

**Steps:**
1. Create test with duration: 5 minutes
2. Start test
3. Verify timer counts down
4. Wait until timer reaches 0
5. Verify auto-submit triggers

**Expected Result:**
- Timer strictly enforced
- Auto-submit at 0 seconds
- No way to continue after time expires

---

### Test 7: Word Count Validation

**Steps:**
1. Create Expression Écrite test (min: 150, max: 300)
2. Take test
3. Type 100 words → Orange warning
4. Type 200 words → Green checkmark
5. Type 400 words → Red warning
6. Try to submit with invalid count → Blocked

**Expected Result:**
- Real-time validation
- Color-coded feedback
- Submission blocked if invalid

---

## 🔍 VERIFICATION CHECKLIST

### Database:
- [ ] `TestQuestion` has `minWords`, `maxWords`, `writingType`, `fileUrl`
- [ ] `Test` has `fileUrl`
- [ ] All fields nullable (optional)

### Admin Page:
- [ ] Expression Écrite category shows word count settings
- [ ] Writing type selector works
- [ ] Questions generated with correct fields
- [ ] Questions saved with all fields

### Test-Taking Page:
- [ ] Expression Écrite shows word count limits
- [ ] Real-time word count validation
- [ ] Long passages paginated
- [ ] PDF viewer displays
- [ ] Expression Orale recorder works
- [ ] Audio uploads and transcribes

### Backend:
- [ ] Questions saved with new fields
- [ ] Evaluation routes correctly
- [ ] Expression Écrite evaluation expert-level
- [ ] Expression Orale evaluation comprehensive

---

## 🐛 COMMON ISSUES & FIXES

### Issue 1: Word Count Not Validating
**Fix:** Check `countWords()` function and validation logic

### Issue 2: PDF Not Displaying
**Fix:** Verify `fileUrl` is saved and returned from backend

### Issue 3: Pagination Not Working
**Fix:** Check `getPassagePages()` and `getCurrentPassagePage()` functions

### Issue 4: Audio Not Transcribing
**Fix:** Verify `/ai/transcription` endpoint works and audio URL is valid

### Issue 5: Evaluation Not Working
**Fix:** Check answer format matches expected: `"transcription|AUDIO_URL:url"`

---

## 📊 SUCCESS CRITERIA

✅ All TypeScript errors fixed
✅ All fields save correctly
✅ Word count validation works
✅ PDF viewer displays
✅ Pagination works
✅ Audio recording works
✅ Transcription works
✅ Evaluation provides expert feedback
✅ Time limits enforced
✅ All categories work correctly

