import { supabase } from '@/lib/supabase';
import { ok, fail, type ApiResult } from './api';
import type { Post, PostStatus } from '@/types/database';

export async function listPosts(companyId: string): Promise<ApiResult<Post[]>> {
  const { data, error } = await supabase
    .from('posts').select('*')
    .eq('company_id', companyId)
    .order('scheduled_at', { ascending: false })
    .limit(200);
  if (error) return fail(error.message);
  return ok(data as Post[]);
}

export async function createPost(companyId: string, post: Partial<Post>): Promise<ApiResult<Post>> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('posts')
    .insert({ ...post, company_id: companyId, created_by: user?.id })
    .select().single();
  if (error) return fail(error.message);
  return ok(data as Post, 'Post created.');
}

export async function updatePost(id: string, patch: Partial<Post>): Promise<ApiResult<Post>> {
  const { data, error } = await supabase.from('posts').update(patch).eq('id', id).select().single();
  if (error) return fail(error.message);
  return ok(data as Post, 'Post updated.');
}

export async function setPostStatus(id: string, status: PostStatus): Promise<ApiResult<Post>> {
  const patch: Partial<Post> = { status };
  if (status === 'APPROVED') {
    const { data: { user } } = await supabase.auth.getUser();
    patch.approved_by = user?.id;
    patch.approved_at = new Date().toISOString();
  }
  return updatePost(id, patch);
}

export async function deletePost(id: string): Promise<ApiResult> {
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) return fail(error.message);
  return ok(null, 'Post deleted.');
}