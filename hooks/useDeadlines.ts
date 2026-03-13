import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchDeadlines, updateDeadlineStatus, snoozeDeadline, deleteDeadline } from '../lib/api';
import { useDeadlineStore } from '../stores/deadlineStore';
import { useEffect } from 'react';
import { Deadline } from '../types';

export function useDeadlines() {
  const setDeadlines = useDeadlineStore((s) => s.setDeadlines);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['deadlines'],
    queryFn: fetchDeadlines,
    refetchInterval: 60000, // Refetch every minute
  });

  useEffect(() => {
    if (query.data) {
      setDeadlines(query.data);
    }
  }, [query.data]);

  const completeMutation = useMutation({
    mutationFn: (id: string) => updateDeadlineStatus(id, 'completed'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['deadlines'] }),
  });

  const snoozeMutation = useMutation({
    mutationFn: ({ id, until }: { id: string; until: string }) =>
      snoozeDeadline(id, until),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['deadlines'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDeadline(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['deadlines'] }),
  });

  return {
    deadlines: query.data || [],
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
    completeDeadline: completeMutation.mutate,
    snoozeDeadline: snoozeMutation.mutate,
    deleteDeadline: deleteMutation.mutate,
  };
}
