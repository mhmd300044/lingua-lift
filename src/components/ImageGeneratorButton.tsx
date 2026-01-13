import { useState } from "react";
import { Wand2, Loader2, Save, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ImageGeneratorButtonProps {
  flashcardId: number;
  englishSentence: string;
  currentImageUrl: string;
  onImageChange: (newImageUrl: string) => void;
  onSave: (imageUrl: string) => void;
}

const ImageGeneratorButton = ({
  flashcardId,
  englishSentence,
  currentImageUrl,
  onImageChange,
  onSave,
}: ImageGeneratorButtonProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [originalImageUrl] = useState(currentImageUrl);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { englishSentence, flashcardId },
      });

      if (error) {
        throw error;
      }

      if (data?.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        onImageChange(data.imageUrl);
        toast.success("New image generated!");
      } else {
        throw new Error("No image URL returned");
      }
    } catch (error) {
      console.error("Error generating image:", error);
      toast.error("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedImageUrl) return;

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please sign in to save custom images.");
        return;
      }

      // Save the custom image to the database with user ownership
      const { error } = await supabase
        .from("flashcard_custom_images")
        .upsert({
          flashcard_id: flashcardId,
          image_url: generatedImageUrl,
          english_sentence: englishSentence,
          user_id: user.id,
        }, {
          onConflict: "flashcard_id",
        });

      if (error) {
        throw error;
      }

      onSave(generatedImageUrl);
      setGeneratedImageUrl(null);
      toast.success("Image saved!");
    } catch (error) {
      console.error("Error saving image:", error);
      toast.error("Failed to save image. Please try again.");
    }
  };

  const handleCancel = () => {
    onImageChange(originalImageUrl);
    setGeneratedImageUrl(null);
    toast.info("Reverted to original image");
  };

  const hasGeneratedImage = generatedImageUrl !== null;

  return (
    <div className="flex gap-1">
      {/* Generate button */}
      <Button
        size="icon"
        variant="secondary"
        className="h-8 w-8 bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg"
        onClick={handleGenerate}
        disabled={isGenerating}
        title="Generate new image"
      >
        {isGenerating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Wand2 className="h-4 w-4" />
        )}
      </Button>

      {/* Save button - only show when there's a generated image */}
      {hasGeneratedImage && (
        <>
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 bg-green-500/90 hover:bg-green-600 text-white shadow-lg"
            onClick={handleSave}
            title="Save this image"
          >
            <Save className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 bg-card/90 backdrop-blur-sm hover:bg-card shadow-lg"
            onClick={handleCancel}
            title="Cancel and revert"
          >
            <X className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
};

export default ImageGeneratorButton;
