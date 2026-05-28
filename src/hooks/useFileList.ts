import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listFiles, deleteFile, retrieveFile } from "@/api/files";

export function useFileList(purpose?: string) {
  return useQuery({
    queryKey: ["files", purpose],
    queryFn: async () => {
      const resp = await listFiles(purpose);
      return resp.files ?? [];
    },
  });
}

export function useDeleteFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => deleteFile(fileId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["files"] }),
  });
}

export function useRetrieveFile() {
  return useMutation({
    mutationFn: (fileId: string) => retrieveFile(fileId),
  });
}
