import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listVoices, deleteVoice, cloneVoice, designVoice } from "@/api/voice";
import type { CloneVoiceRequest, DesignVoiceRequest, ListVoicesResponse } from "@/api/types";

export function useVoiceList() {
  return useQuery({
    queryKey: ["voices"],
    queryFn: async (): Promise<ListVoicesResponse> => {
      return listVoices();
    },
  });
}

export function useDeleteVoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ voiceId, voiceType }: { voiceId: string; voiceType: string }) =>
      deleteVoice(voiceId, voiceType),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voices"] }),
  });
}

export function useCloneVoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: CloneVoiceRequest) => cloneVoice(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voices"] }),
  });
}

export function useDesignVoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: DesignVoiceRequest) => designVoice(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["voices"] }),
  });
}
