import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getArticleById, deleteArticle } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getArticleById(id);
        setArticle(res.data.data);
      } catch {
        toast.error('Article not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this article permanently?')) return;
    setDeleting(true);
    try {
      await deleteArticle(id);
      toast.success('Article deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
      setDeleting(false);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  if (loading) return <div className="spinner-wrap"><div className="spinner"></div></div>;
  if (!article) return null;

  const isOwner = isAuthenticated && user?.id === article.author_id;

  return (
    <div className="article-detail">
      {/* Back */}
      <div style={{ marginBottom: 24 }}>
        <Link to="/" className="btn btn-secondary btn-sm">← Back to Articles</Link>
      </div>

      <div className="article-detail-header">
        <span className="article-card-category" style={{ marginBottom: 16, display: 'inline-block' }}>
          {article.category}
        </span>
        <h1 className="article-detail-title">{article.title}</h1>

        <div className="article-detail-meta">
          <div className="author-badge">
            <div className="author-avatar">
              {article.author?.charAt(0).toUpperCase()}
            </div>
            <span>{article.author}</span>
          </div>
          <span>📅 {formatDate(article.created_at)}</span>
          {article.updated_at !== article.created_at && (
            <span style={{ color: 'var(--text-dim)' }}>Updated: {formatDate(article.updated_at)}</span>
          )}
        </div>

        {/* Tags */}
        {article.tags?.length > 0 && (
          <div className="article-card-tags" style={{ marginTop: 12 }}>
            {article.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
          </div>
        )}

        {/* Owner Actions */}
        {isOwner && (
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Link to={`/edit/${article.id}`} className="btn btn-secondary btn-sm">✏️ Edit Article</Link>
            <button
              onClick={handleDelete}
              className="btn btn-danger btn-sm"
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : '🗑️ Delete'}
            </button>
          </div>
        )}
      </div>

      <div className="article-divider" />

      {/* Article Content */}
      <div
        className="article-content"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
    </div>
  );
};

export default ArticleDetail;
