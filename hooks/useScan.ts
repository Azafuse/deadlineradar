import { useMutation, useQueryClient } from '@tanstack/react-query';
import { triggerScan } from '../lib/api';
import { useDeadlineStore } from '../stores/deadlineStore';

export function useScan() {
  const queryClient = useQueryClient();
  const { isScanning, setIsScanning, setLastScanAt } = useDeadlineStore();

  const mutation = useMutation({
    mutationFn: (emailAccountId: string) => triggerScan(emailAccountId),
    onMutate: () => setIsScanning(true),
    onSuccess: (data) => {
      setIsScanning(false);
      setLastScanAt(data.completed_at || new Date().toISOString());
      queryClient.invalidateQueries({ queryKey: ['deadlines'] });
    },
    onError: () => setIsScanning(false),
  });

  return {
    scan: mutation.mutate,
    isScanning,
    error: mutation.error,
  };
}
