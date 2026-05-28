import { useMutation } from "@tanstack/react-query";
import { generateLyrics } from "@/api/music";
import type { GenerateLyricsRequest } from "@/api/types";

export function useGenerateLyrics() {
  return useMutation({
    mutationFn: (req: GenerateLyricsRequest) => generateLyrics(req),
  });
}
