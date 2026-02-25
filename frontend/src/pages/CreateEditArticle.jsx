import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import toast from 'react-hot-toast';
import { createArticle, updateArticle, getArticleById, aiImprove, aiSummarize, aiTags } from '../api';

const CATEGORIES = ['Tech', 'AI', 'Backend', 'Frontend', 'DevOps', 'Other'];

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link'],
    [{ color: [] }, { background: [] }],
    ['clean'],
  ],
};

const QUILL_FORMATS = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'blockquote', 'code-block',
  'link', 'color', 'background',
];

const AIPanel = ({ onImprove, onSummarize, onTagSuggest, aiLoading }) => (
  <div className="ai-panel">
    <div className="ai-panel-title">
      <span>✨</span> AI Writing Assistant
    </div>
    <div className="ai-panel-actions">
      <button
        type="button"
        className="btn btn-ai btn-sm"
        onClick={onImprove}
        disabled={!!aiLoading}
      >
        <span>🪄 Improve with AI</span>
      </button>
      <button
        type="button"
        className="btn btn-ai btn-sm"
        onClick={onSummarize}
        disabled={!!aiLoading}
      >
        <span>📝 Generate Summary</span>
      </button>
      <button
        type="button"
        className="btn btn-ai btn-sm"
        onClick={onTagSuggest}
        disabled={!!aiLoading}
      >
        <span>🏷️ Suggest Tags</span>
      </button>
    </div>
    {aiLoading && (
      <div className="ai-loading">
        <div className="ai-loading-dot"></div>
        <div className="ai-loading-dot"></div>
        <div className="ai-loading-dot"></div>
        <span>AI is {aiLoading}...</span>
      </div>
    )}
  </div>
);

const CreateEditArticle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    category: 'Tech',
    content: '',
    summary: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [aiLoading, setAiLoading] = useState('');
  const [error, setError] = useState('');

  // Load article for edit
  useEffect(() => {
    if (!isEdit) return;
    const fetch = async () => {
      try {
        const res = await getArticleById(id);
        const a = res.data.data;
        setForm({
          title: a.title,
          category: a.category,
          content: a.content,
          summary: a.summary || '',
          tags: (a.tags || []).join(', '),
        });
      } catch {
        toast.error('Failed to load article');
        navigate('/dashboard');
      } finally {
        setFetchLoading(false);
      }
    };
    fetch();
  }, [id, isEdit, navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleContentChange = (value) =>
    setForm((prev) => ({ ...prev, content: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) return setError('Title is required');
    if (!form.content || form.content === '<p><br></p>') return setError('Content is required');

    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      if (isEdit) {
        await updateArticle(id, payload);
        toast.success('Article updated! ✅');
        navigate(`/articles/${id}`);
      } else {
        const res = await createArticle(payload);
        toast.success('Article published! 🎉');
        navigate(`/articles/${res.data.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save article');
    } finally {
      setLoading(false);
    }
  };

  // ── AI handlers ──────────────────────────────────────────────────

  const handleImprove = async () => {
    const stripped = form.content.replace(/<[^>]*>/g, ' ').trim();
    if (!stripped) return toast.error('Write some content first!');
    setAiLoading('improving your content');
    try {
      const res = await aiImprove({ content: form.content, title: form.title });
      setForm((prev) => ({ ...prev, content: `<p>${res.data.data.improved.replace(/\n/g, '</p><p>')}</p>` }));
      toast.success('✨ Content improved by AI!');
    } catch {
      toast.error('AI assist unavailable. Make sure you\'re logged in and server is running.');
    } finally {
      setAiLoading('');
    }
  };

  const handleSummarize = async () => {
    const stripped = form.content.replace(/<[^>]*>/g, ' ').trim();
    if (!stripped) return toast.error('Write some content first!');
    setAiLoading('generating summary');
    try {
      const res = await aiSummarize({ content: form.content, title: form.title });
      setForm((prev) => ({ ...prev, summary: res.data.data.summary }));
      toast.success('📝 Summary generated!');
    } catch {
      toast.error('AI assist unavailable.');
    } finally {
      setAiLoading('');
    }
  };

  const handleTagSuggest = async () => {
    const stripped = form.content.replace(/<[^>]*>/g, ' ').trim();
    if (!stripped) return toast.error('Write some content first!');
    setAiLoading('suggesting tags');
    try {
      const res = await aiTags({ content: form.content, title: form.title });
      setForm((prev) => ({ ...prev, tags: res.data.data.tags.join(', ') }));
      toast.success('🏷️ Tags suggested!');
    } catch {
      toast.error('AI assist unavailable.');
    } finally {
      setAiLoading('');
    }
  };

  if (fetchLoading) return <div className="spinner-wrap"><div className="spinner"></div></div>;

  return (
    <div className="editor-page">
      <h1 className="editor-page-title">
        {isEdit ? '✏️ Edit Article' : '✏️ Create New Article'}
      </h1>
      <p className="editor-page-sub">
        {isEdit
          ? 'Update your article content below'
          : 'Share your knowledge — use AI Assist to enhance your writing'}
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {/* AI Assist Panel */}
      <AIPanel
        onImprove={handleImprove}
        onSummarize={handleSummarize}
        onTagSuggest={handleTagSuggest}
        aiLoading={aiLoading}
      />

      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="form-group">
          <label className="form-label">Article Title *</label>
          <input
            type="text"
            name="title"
            className="form-control"
            placeholder="Write a clear, descriptive title..."
            value={form.title}
            onChange={handleChange}
            required
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Category *</label>
          <select name="category" className="form-control" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Rich Text Editor (Quill) */}
        <div className="form-group">
          <label className="form-label">Content * <span style={{ color: 'var(--text-dim)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(Rich Text Editor)</span></label>
          <div className="quill-wrapper">
            <ReactQuill
              theme="snow"
              value={form.content}
              onChange={handleContentChange}
              modules={QUILL_MODULES}
              formats={QUILL_FORMATS}
              placeholder="Start writing your article... You can use AI Assist buttons above to improve your content."
            />
          </div>
        </div>

        {/* Summary (AI-generated or manual) */}
        <div className="form-group">
          <label className="form-label">
            Summary
            <span style={{ marginLeft: 8, background: 'rgba(108,99,255,0.12)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 12, fontSize: '0.7rem', fontWeight: 600 }}>
              AI can generate this ✨
            </span>
          </label>
          <textarea
            name="summary"
            className="form-control"
            rows={3}
            placeholder="A short summary shown on article cards — or click 'Generate Summary' above to auto-fill..."
            value={form.summary}
            onChange={handleChange}
          />
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">
            Tags
            <span style={{ marginLeft: 8, background: 'rgba(108,99,255,0.12)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 12, fontSize: '0.7rem', fontWeight: 600 }}>
              AI can suggest ✨
            </span>
          </label>
          <input
            type="text"
            name="tags"
            className="form-control"
            placeholder="React, Node.js, API, MySQL (comma-separated)"
            value={form.tags}
            onChange={handleChange}
          />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 4 }}>Separate tags with commas</span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Publishing...' : isEdit ? '✅ Update Article' : '🚀 Publish Article'}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEditArticle;
