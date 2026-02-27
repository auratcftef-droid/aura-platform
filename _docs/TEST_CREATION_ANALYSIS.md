# Test Creation & Bluebook Redesign Compatibility Analysis

## Summary

The Bluebook redesign **DOES NOT** affect test creation logic. It only changes the **display** of tests when students take them. However, there are issues with category-specific test creation that need to be fixed.

## Issues Identified

### 1. Missing Media URL Storage
- **Problem**: Test questions need `audioUrl`, `videoUrl`, `imageUrl` for different test categories, but the database schema doesn't have these fields
- **Solution**: Store media URLs in the `options` JSON field of `TestQuestion`
- **Impact**: Comprehension orale (listening) and comprehension écrite (reading) tests don't display media properly

### 2. Test-Level File URL
- **Problem**: Reading comprehension tests need a `fileUrl` for the passage, but `Test` model doesn't have this field
- **Solution**: Store `fileUrl` in test metadata or tags array, then extract when fetching
- **Impact**: Reading passages won't display in the Bluebook interface

### 3. Category-Specific Handling Gaps

#### Comprehension Orale (Listening)
- ✅ Audio upload UI exists
- ❌ Audio files not uploaded to Cloudinary
- ❌ Audio URLs not saved to questions
- **Fix**: Upload audio to Cloudinary and store URL in question's `options.audioUrl`

#### Comprehension Écrite (Reading)
- ✅ PDF upload UI exists
- ❌ PDF files not uploaded to Cloudinary
- ❌ PDF URL not saved to test
- **Fix**: Upload PDF to Cloudinary and store URL in test metadata

#### Expression Orale (Speaking)
- ✅ PDF upload with sujets extraction works
- ✅ Voice selection and duration settings work
- **Status**: Already properly implemented

#### Vocabulaire/Grammaire
- ✅ PDF upload for AI generation works
- ✅ AI question generation works
- **Status**: Already properly implemented

### 4. AI Question Generation
- ✅ Endpoint exists: `/api/ai/generate-questions`
- ✅ Works for text prompts
- ⚠️ Needs better formatting for category-specific questions
- **Fix**: Ensure AI returns properly formatted questions with correct structure

## Data Flow

### Test Creation Flow
1. Admin fills questionnaire form (`/admin/content/questionnaire`)
2. For **reading comprehension**: Upload PDF → Should upload to Cloudinary → Get URL → Store in test metadata
3. For **listening comprehension**: Upload audio → Should upload to Cloudinary → Get URL → Store in question `options.audioUrl`
4. Questions are created → Media URLs stored in `options` JSON
5. Test is saved with questions

### Test Taking Flow (Bluebook Interface)
1. Fetch test data from `/api/tests/:testId`
2. Backend should transform questions to extract media URLs from `options` JSON
3. Frontend displays:
   - Left pane: Reading passage (from `test.fileUrl`) or question text
   - Right pane: Questions with media (audio/video/images) if available

## Required Fixes

### Backend (`testService.ts`)
1. Transform questions when fetching to extract media URLs from `options` JSON
2. Add `fileUrl` to test data if stored in metadata/tags
3. Ensure questions have `audioUrl`, `videoUrl`, `imageUrl` extracted from `options`

### Frontend (`questionnaire/page.tsx`)
1. Upload audio files to Cloudinary for listening comprehension
2. Upload PDF files to Cloudinary for reading comprehension
3. Store URLs in appropriate places (test metadata or question options)

### AI Service (`aiService.ts`)
1. Ensure generated questions match expected format
2. Return questions with proper structure for all categories

## Compatibility Status

✅ **Test Creation Logic**: Unchanged by Bluebook redesign
✅ **Database Schema**: Compatible (using JSON fields for flexibility)
⚠️ **Media Storage**: Needs implementation
⚠️ **Data Transformation**: Needs implementation in backend service

## Next Steps

1. Fix audio/PDF upload for category-specific tests
2. Update backend to transform questions with media URLs
3. Update frontend to handle transformed data
4. Test all category types end-to-end

