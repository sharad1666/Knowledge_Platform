import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyArticles, deleteArticle } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchArticles = async () => {
    try {
      const res = await getMyArticles();
      setArticles(res.data.data);
    } catch { toast.error('Failed to load articles'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchArticles(); }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteArticle(id);
      toast.success('Article deleted');
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>My Articles</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Welcome back, <strong style={{ color: 'var(--primary)' }}>{user?.username}</strong>!
          </p>
        </div>
        <Link to="/create" className="btn btn-primary">✏️ New Article</Link>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Articles', value: articles.length, icon: '📄' },
          { label: 'Categories', value: [...new Set(articles.map(a => a.category))].length, icon: '📂' },
          { label: 'Tags Used', value: [...new Set(articles.flatMap(a => a.tags || []))].length, icon: '🏷️' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ flex: '1', minWidth: 140, textAlign: 'center', padding: '20px 24px' }}>
            <div style={{ fontSize: '1.8rem' }}>{stat.icon}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>{stat.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Articles List */}
      {loading ? (
        <div className="spinner-wrap"><div className="spinner"></div></div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <h3>No articles yet</h3>
          <p>Share your first piece of knowledge with the world!</p>
          <Link to="/create" className="btn btn-primary">Create First Article</Link>
        </div>
      ) : (
        <div className="dashboard-row">
          {articles.map((article) => (
            <div key={article.id} className="dashboard-item">
              <div className="dashboard-item-info">
                <div className="dashboard-item-title">{article.title}</div>
                <div className="dashboard-item-meta">
                  <span className="article-card-category" style={{ marginRight: 10 }}>{article.category}</span>
                  📅 {formatDate(article.created_at)}
                  {article.tags?.length > 0 && (
                    <span style={{ marginLeft: 10 }}>
                      🏷️ {article.tags.slice(0, 3).join(', ')}
                    </span>
                  )}
                </div>
              </div>
              <div className="dashboard-item-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/articles/${article.id}`)}
                >
                  👁️ View
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/edit/${article.id}`)}
                >
                  ✏️ Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(article.id, article.title)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
