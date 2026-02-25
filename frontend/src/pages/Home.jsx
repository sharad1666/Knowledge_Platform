import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getArticles } from '../api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Tech', 'AI', 'Backend', 'Frontend', 'DevOps', 'Other'];

const ArticleCard = ({ article }) => {
  const navigate = useNavigate();
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="article-card" onClick={() => navigate(`/articles/${article.id}`)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span className="article-card-category">{article.category}</span>
      </div>
      <h3 className="article-card-title">{article.title}</h3>
      {article.summary && <p className="article-card-summary">{article.summary}</p>}
      {article.tags?.length > 0 && (
        <div className="article-card-tags">
          {article.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>
      )}
      <div className="article-card-meta">
        <span>👤 {article.author}</span>
        <span>📅 {formatDate(article.created_at)}</span>
      </div>
    </div>
  );
};

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category) params.category = category;
      if (tagFilter) params.tag = tagFilter;
      const res = await getArticles(params);
      setArticles(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, tagFilter, page]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const clearFilters = () => { setSearch(''); setSearchInput(''); setCategory(''); setTagFilter(''); setPage(1); };

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      {/* Hero */}
      <div className="hero">
        <h1 className="hero-title">Share & Discover Technical Knowledge</h1>
        <p className="hero-sub">Deep-dive articles on AI, Backend, Frontend, DevOps & more</p>
        {!isAuthenticated && (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28 }}>
            <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Sign In</Link>
          </div>
        )}
        
        {isAuthenticated && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28, position: 'relative', zIndex: 1 }}>
            <Link to="/create" className="btn btn-primary btn-lg">✏️ Write an Article</Link>
          </div>
        )}
      </div>

      {/* Search + Filter Bar */}
      <form onSubmit={handleSearch}>
        <div className="search-bar">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search articles by title, content, or tags..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <select className="filter-select" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
          {(search || category || tagFilter) && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>Clear</button>
          )}
        </div>
      </form>

      {/* Active Filters */}
      {(search || category) && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {search && <span className="active-filter">🔍 "{search}" <button onClick={() => { setSearch(''); setSearchInput(''); }}>×</button></span>}
          {category && <span className="active-filter">📂 {category} <button onClick={() => setCategory('')}>×</button></span>}
        </div>
      )}

      {/* Section Header */}
      <div className="section-header">
        <h2 className="section-title">
          {search || category ? 'Search Results' : 'Latest Articles'}
          {pagination && <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400, marginLeft: 10 }}>({pagination.total})</span>}
        </h2>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="spinner-wrap"><div className="spinner"></div></div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <h3>No articles found</h3>
          <p>{search || category ? 'Try different keywords or clear filters' : 'Be the first to share your knowledge!'}</p>
          {isAuthenticated && <Link to="/create" className="btn btn-primary">Write First Article</Link>}
        </div>
      ) : (
        <div className="articles-grid">
          {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
