import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, FileText, Image as ImageIcon, Film } from 'lucide-react';
import { useActiveCompany } from '@/hooks/useActiveCompany';
import { supabase } from '@/lib/supabase';
import { EmptyState } from '@/components/EmptyState';

export function MediaLibraryPage() {
  const { company } = useActiveCompany();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: assets = [] } = useQuery({
    queryKey: ['product_assets', company?.id],
    queryFn: async () => {
      const { data } = await supabase.from('product_assets').select('*').eq('company_id', company!.id).order('created_at', { ascending: false });
      return data ?? [];
    },
    enabled: !!company,
  });

  const upload = async (file: File) => {
    if (!company) return;
    setUploading(true);
    const path = `${company.id}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from('media_library').upload(path, file);
    if (!upErr) {
      await supabase.from('product_assets').insert({
        company_id: company.id, name: file.name, storage_path: path,
        mime_type: file.type, size_bytes: file.size,
      });
      qc.invalidateQueries({ queryKey: ['product_assets', company.id] });
    }
    setUploading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Media Library</h1>
        <button onClick={() => fileRef.current?.click()} disabled={uploading}
          className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50">
          <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>

      {assets.length === 0 ? (
        <EmptyState title="No media yet" description="Upload images, videos, and documents to use in your posts." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
          {assets.map((a: any) => (
            <div key={a.id} className="overflow-hidden rounded-xl border bg-card">
              <div className="flex h-28 items-center justify-center bg-muted/40">
                {a.mime_type?.startsWith('image') ? <ImageIcon size={32} className="text-muted-foreground" />
                  : a.mime_type?.startsWith('video') ? <Film size={32} className="text-muted-foreground" />
                  : <FileText size={32} className="text-muted-foreground" />}
              </div>
              <div className="p-2">
                <div className="truncate text-xs font-medium" title={a.name}>{a.name}</div>
                <div className="text-[10px] text-muted-foreground">{formatBytes(a.size_bytes)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatBytes(n: number | null) {
  if (!n) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}