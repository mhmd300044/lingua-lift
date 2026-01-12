-- Create storage bucket for flashcard images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('flashcard-images', 'flashcard-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to flashcard images
CREATE POLICY "Public Access to flashcard images"
ON storage.objects FOR SELECT
USING (bucket_id = 'flashcard-images');

-- Allow authenticated and anonymous users to upload
CREATE POLICY "Anyone can upload flashcard images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'flashcard-images');

-- Allow anyone to update flashcard images
CREATE POLICY "Anyone can update flashcard images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'flashcard-images');

-- Create table to store custom flashcard images
CREATE TABLE public.flashcard_custom_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flashcard_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  english_sentence TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS but allow public access since no auth
ALTER TABLE public.flashcard_custom_images ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read images
CREATE POLICY "Anyone can view flashcard images"
ON public.flashcard_custom_images FOR SELECT
USING (true);

-- Allow anyone to insert images
CREATE POLICY "Anyone can insert flashcard images"
ON public.flashcard_custom_images FOR INSERT
WITH CHECK (true);

-- Allow anyone to update images
CREATE POLICY "Anyone can update flashcard images"
ON public.flashcard_custom_images FOR UPDATE
USING (true);

-- Allow anyone to delete images
CREATE POLICY "Anyone can delete flashcard images"
ON public.flashcard_custom_images FOR DELETE
USING (true);