-- Add user_id column to flashcard_custom_images
ALTER TABLE public.flashcard_custom_images 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing overly permissive RLS policies
DROP POLICY IF EXISTS "Anyone can delete flashcard images" ON public.flashcard_custom_images;
DROP POLICY IF EXISTS "Anyone can insert flashcard images" ON public.flashcard_custom_images;
DROP POLICY IF EXISTS "Anyone can update flashcard images" ON public.flashcard_custom_images;
DROP POLICY IF EXISTS "Anyone can view flashcard images" ON public.flashcard_custom_images;

-- Create secure owner-based RLS policies
-- Users can view their own custom flashcard images
CREATE POLICY "Users can view own flashcard images"
ON public.flashcard_custom_images
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own flashcard images
CREATE POLICY "Users can insert own flashcard images"
ON public.flashcard_custom_images
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own flashcard images
CREATE POLICY "Users can update own flashcard images"
ON public.flashcard_custom_images
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own flashcard images
CREATE POLICY "Users can delete own flashcard images"
ON public.flashcard_custom_images
FOR DELETE
USING (auth.uid() = user_id);