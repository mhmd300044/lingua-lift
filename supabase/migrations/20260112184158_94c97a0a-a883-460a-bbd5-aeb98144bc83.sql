-- Add unique constraint on flashcard_id for upsert functionality
ALTER TABLE public.flashcard_custom_images
ADD CONSTRAINT flashcard_custom_images_flashcard_id_key UNIQUE (flashcard_id);