import { useMutation } from "@tanstack/react-query";
import { generateMusic } from "@/api/music";
import { useMusicStore } from "@/store/musicStore";
import type { GenerateMusicRequest, MusicGenerationResult } from "@/api/types";
import { nanoid } from "@/lib/utils";

export function useGenerateMusic() {
  const addResult = useMusicStore((s) => s.addResult);

  return useMutation({
    mutationFn: async (req: GenerateMusicRequest) => {
      const resp = await generateMusic(req);
      const result: MusicGenerationResult = {
        id: nanoid(),
        createdAt: Date.now(),
        model: req.model as MusicGenerationResult["model"],
        prompt: req.prompt,
        lyrics: req.lyrics,
        audioUrl: resp.data?.audio && req.output_format !== "hex"
          ? resp.data.audio
          : undefined,
        audioHex: resp.data?.audio && req.output_format === "hex"
          ? resp.data.audio
          : undefined,
        duration: resp.extra_info?.music_duration != null
          ? resp.extra_info.music_duration / 1000
          : undefined,
        sampleRate: resp.extra_info?.music_sample_rate ?? undefined,
        traceId: resp.trace_id ?? undefined,
      };
      // hex → Blob URL
      if (result.audioHex) {
        const bytes = hexToUint8Array(result.audioHex);
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "audio/mpeg" });
        result.audioBlobUrl = URL.createObjectURL(blob);
      }
      addResult(result);
      return result;
    },
  });
}

function hexToUint8Array(hex: string): Uint8Array {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return arr;
}
