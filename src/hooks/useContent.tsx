import { toPlainSiteText } from '@/lib/site-text-format';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { resolveSiteText } from '@/lib/site-texts';
import { EditableSiteText } from '@/components/EditableSiteText';

export const useContent = () => {
  const { data: content = {}, isLoading: loading, refetch } = useQuery({
    queryKey: ['website-content'],
    queryFn: async () => {
      const { data, error } = await supabase.from('content').select('key, value');
      if (error) throw error;
      return Object.fromEntries((data || []).map(item => [item.key, item.value])) as Record<string, string>;
    },
  });
  const getContent = (key: string, defaultValue = '') => toPlainSiteText(resolveSiteText(content, key, defaultValue));
  const renderContent = (key: string, defaultValue = '') => <EditableSiteText key={key} textKey={key} value={resolveSiteText(content, key, defaultValue)} defaultValue={defaultValue} />;
  return { content, loading, getContent, renderContent, refetch };
};
