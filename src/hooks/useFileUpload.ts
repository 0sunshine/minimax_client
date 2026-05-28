import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadFile } from "@/api/files";

export function useFileUpload() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ filePath, purpose }: { filePath: string; purpose: string }) =>
      uploadFile(filePath, purpose),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["files"] });
    },
  });
}
