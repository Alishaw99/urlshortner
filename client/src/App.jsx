import { useEffect, useState } from 'react';

const formatDate = (date) => {
  if (!date) return 'Just now';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'Just now'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(parsed);
};

const getShortUrl = (item) => item.shortUrl || `${window.location.origin}/${item.id}`;

function LinkIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9.5 14.5 14.5 9.5M7.4 16.6l-1.1 1.1a4.1 4.1 0 0 1-5.8-5.8l4.2-4.2a4.1 4.1 0 0 1 5.8 0M16.6 7.4l1.1-1.1a4.1 4.1 0 0 1 5.8 5.8l-4.2 4.2a4.1 4.1 0 0 1-5.8 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function App() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/urls')
      .then((response) => (response.ok ? response.json() : { urls: [] }))
      .then((data) => {
        if (active && Array.isArray(data.urls)) setLinks(data.urls);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  async function copyLink(item) {
    const value = getShortUrl(item);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(item.id);
      window.setTimeout(() => setCopied((current) => (current === item.id ? '' : current)), 1800);
    } catch {
      setError('Clipboard access is unavailable. Select and copy the link instead.');
    }
  }

  async function createLink(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    let parsed;
    try {
      parsed = new URL(url.trim());
    } catch {
      setError('Enter a complete link, including https://');
      return;
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      setError('Only HTTP and HTTPS links can be shortened.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/urls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: parsed.toString() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not create your link. Try again.');
      const created = data.url && typeof data.url === 'object' ? data.url : data;
      setLinks((current) => [created, ...current.filter((item) => item.id !== created.id)]);
      setUrl('');
      setNotice('Your short link is ready.');
      await copyLink(created);
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="snip home">
          <span className="brand-mark"><LinkIcon /></span>
          <span>snip<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> A little link utility</span>
      </header>

      <main id="home">
        <section className="hero" aria-labelledby="hero-title">
          <div className="eyebrow"><span className="eyebrow-line" /> SMALL LINKS, BIG REACH</div>
          <h1 id="hero-title">Make room<br />for <span>what matters.</span></h1>
          <p className="hero-copy">Turn long, unwieldy URLs into clean little links<br className="desktop-break" /> that are ready to go wherever you are.</p>

          <form className="shorten-card" onSubmit={createLink}>
            <label htmlFor="long-url">YOUR LONG LINK</label>
            <div className="input-row">
              <LinkIcon className="input-icon" />
              <input
                id="long-url"
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder="Paste a URL to shorten..."
                value={url}
                onChange={(event) => { setUrl(event.target.value); setError(''); }}
                maxLength={2048}
                required
                aria-describedby={error ? 'form-message' : undefined}
              />
              <button type="submit" disabled={loading || !url.trim()}>
                {loading ? <><span className="spinner" /> Making link</> : <>Shorten link <span aria-hidden="true">↗</span></>}
              </button>
            </div>
            <div className="form-footer">
              <span id="form-message" className={error ? 'form-message error' : 'form-message'} role={error ? 'alert' : 'status'}>
                {error || notice || 'Free, simple, and ready in a second.'}
              </span>
              <span className="secure-note"><span aria-hidden="true">✳</span> No account needed</span>
            </div>
          </form>
        </section>

        <section className="recent-section" aria-labelledby="recent-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">YOUR WORKSPACE</p>
              <h2 id="recent-title">Recent links <span className="count-pill">{links.length}</span></h2>
            </div>
            <span className="live-label"><span className="status-dot" /> Latest first</span>
          </div>

          {links.length ? (
            <div className="link-list">
              {links.slice(0, 8).map((item) => (
                <article className="link-row" key={item.id}>
                  <div className="link-symbol"><LinkIcon /></div>
                  <div className="link-details">
                    <a className="short-url" href={getShortUrl(item)} target="_blank" rel="noreferrer">{getShortUrl(item).replace(/^https?:\/\//, '')}</a>
                    <span className="original-url" title={item.url}>{item.url}</span>
                  </div>
                  <div className="link-meta"><strong>{item.clicks || 0}</strong><span>clicks</span></div>
                  <time className="link-date" dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                  <button className={`copy-button ${copied === item.id ? 'copied' : ''}`} onClick={() => copyLink(item)} type="button" aria-label={`Copy ${getShortUrl(item)}`}>
                    {copied === item.id ? 'Copied ✓' : 'Copy'}
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-art"><LinkIcon /></div>
              <div><h3>Your next great link starts here.</h3><p>Shortened links will show up here so they’re easy to find again.</p></div>
            </div>
          )}
        </section>
      </main>

      <footer className="footer"><span>snip<span className="brand-period">.</span></span><span>Less link. More lovely.</span><span>Made for sharing <span className="footer-star">✳</span></span></footer>
    </div>
  );
}

export default App;
