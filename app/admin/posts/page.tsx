'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, Post } from '@/lib/supabase';
import { Plus, Pencil, Trash2, FileText, Eye } from 'lucide-react';

export default function PostsAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    cover_image: '',
    author_name: 'Antigravity Editorial',
    published: false,
  });
  const [saving, setSaving] = useState(false);

  const fetchPosts = useCallback(async () => {
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const openCreateModal = () => {
    setEditingPost(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      cover_image: '',
      author_name: 'Antigravity Editorial',
      published: false,
    });
    setShowModal(true);
  };

  const openEditModal = (post: Post) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      content: post.content,
      cover_image: post.cover_image || '',
      author_name: post.author_name,
      published: post.published,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setSaving(true);
    try {
      const postData = {
        title: formData.title,
        slug: formData.slug || generateSlug(formData.title),
        excerpt: formData.excerpt || null,
        content: formData.content,
        cover_image: formData.cover_image || null,
        author_name: formData.author_name,
        published: formData.published,
        published_at: formData.published ? new Date().toISOString() : null,
      };

      if (editingPost) {
        const { error } = await supabase
          .from('posts')
          .update(postData)
          .eq('id', editingPost.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('posts').insert([postData]);
        if (error) throw error;
      }

      setShowModal(false);
      fetchPosts();
    } catch (error) {
      console.error('Error saving post:', error);
      alert('Failed to save post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: Post) => {
    if (!supabase || !confirm(`Delete "${post.title}"?`)) return;

    try {
      const { error } = await supabase.from('posts').delete().eq('id', post.id);
      if (error) throw error;
      fetchPosts();
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post.');
    }
  };

  const togglePublished = async (post: Post) => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('posts')
        .update({
          published: !post.published,
          published_at: !post.published ? new Date().toISOString() : null,
        })
        .eq('id', post.id);
      if (error) throw error;
      fetchPosts();
    } catch (error) {
      console.error('Error updating post:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Blog Posts</h1>
          <p className="text-cream-muted mt-1">Manage editorial content</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="card-luxury text-center py-12">
          <FileText className="w-12 h-12 text-cream-muted mx-auto mb-4" />
          <p className="text-cream-muted">No posts yet. Create your first article.</p>
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-luxury">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {post.cover_image ? (
                          <img
                            src={post.cover_image}
                            alt={post.title}
                            className="w-12 h-12 object-cover rounded-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-forest-dark rounded-sm flex items-center justify-center">
                            <FileText className="w-5 h-5 text-cream-muted" />
                          </div>
                        )}
                        <div>
                          <p className="text-cream font-medium">{post.title}</p>
                          <p className="text-cream-muted text-sm truncate max-w-xs">
                            {post.excerpt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-cream-muted">{post.author_name}</td>
                    <td className="text-cream-muted">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString()
                        : 'Draft'}
                    </td>
                    <td>
                      <button
                        onClick={() => togglePublished(post)}
                        className={
                          post.published ? 'badge-success cursor-pointer' : 'badge-error cursor-pointer'
                        }
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(post)}
                          className="p-2 text-cream-muted hover:text-gold luxury-transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post)}
                          className="p-2 text-cream-muted hover:text-red-400 luxury-transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-forest-light border border-cream/10 rounded-sm w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-cream/10 sticky top-0 bg-forest-light z-10">
              <h2 className="font-serif text-xl text-gold">
                {editingPost ? 'Edit Post' : 'Create Post'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-cream-muted hover:text-cream luxury-transition"
              >
                <FileText className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: prev.slug || generateSlug(e.target.value),
                      }));
                    }}
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                    className="input-luxury"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Author</label>
                  <input
                    type="text"
                    value={formData.author_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, author_name: e.target.value }))
                    }
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="label-luxury">Cover Image URL</label>
                  <input
                    type="text"
                    value={formData.cover_image}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, cover_image: e.target.value }))
                    }
                    className="input-luxury"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
              </div>

              <div>
                <label className="label-luxury">Excerpt</label>
                <input
                  type="text"
                  value={formData.excerpt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
                  className="input-luxury"
                  placeholder="Brief summary for listings"
                />
              </div>

              <div>
                <label className="label-luxury">Content (supports plain text)</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                  className="input-luxury min-h-[200px]"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={formData.published}
                  onChange={(e) => setFormData((prev) => ({ ...prev, published: e.target.checked }))}
                  className="w-4 h-4"
                />
                <label htmlFor="published" className="text-cream text-sm">
                  Publish immediately
                </label>
              </div>

              <div className="flex items-center justify-end gap-4 pt-4 border-t border-cream/10 sticky bottom-0 bg-forest-light">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingPost ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
