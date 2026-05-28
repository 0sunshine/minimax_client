import { useMutation } from "@tanstack/react-query";
import { preprocessCover } from "@/api/music";
import { useMusicStore } from "@/store/musicStore";
import type { PreprocessCoverRequest } from "@/api/types";

export function useCoverPreprocess() {
  const store = useMusicStore();

  return useMutation({
    mutationFn: (req: PreprocessCoverRequest) => preprocessCover(req),
    onSuccess: (data) => {
      if (data.cover_feature_id) {
        store.setCoverFeatureId(data.cover_feature_id);
      }
      if (data.formatted_lyrics) {
        store.setExtractedLyrics(data.formatted_lyrics);
      }
    },
  });
}
