import { useQuery } from '@tanstack/react-query';
import { BookOpen, FileText } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';
import { EmptyState } from '@/components/EmptyState';

export function BrandKnowledgePage() {
  const { company } = useActiveCompany();
  const { data: docs = [] } = useQuery({
    queryKey: ['brand_documents', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('brand_documents').select('*').eq('company_id', company!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!company,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Brand Knowledge Base</h1>
        <p className="text-sm text-muted-foreground">Documents the AI uses to stay accurate. It never invents product specs.</p>
      </div>
      {docs.length === 0 ? (
        <EmptyState title="No documents yet" description="Add company docs, FAQs, brand guidelines, and previous captions." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {docs.map((d: any) => (
            <div key={d.id} className="flex items-start gap-3 rounded-xl border bg-card p-4">
              <FileText size={20} className="mt-0.5 text-primary" />
              <div>
                <div className="font-medium">{d.name}</div>
                <div className="text-xs text-muted-foreground">{d.doc_type?.replace('_', ' ')}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        <BookOpen size={16} /> The Content Studio and Assistant read this knowledge base on every generation.
      </div>
    </div>
  );
}