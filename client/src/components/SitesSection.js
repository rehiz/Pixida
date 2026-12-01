import { MdLocationCity, MdStar } from "react-icons/md";

function stars(rate) {
  return Math.min(Math.ceil(parseInt(rate) / 1.5), 5);
}

export default function SitesSection({ sites, sitesLoading, city }) {
  return (
    <section className="panel sites-panel">
      <header className="panel_head panel_head--row">
        <h2 className="section_title">
          <MdLocationCity className="section_icon" />
          Must-see{city ? ` in ${city}` : ""}
        </h2>
        {sites.length > 0 && <span className="count_pill">{sites.length}</span>}
      </header>

      <div className="panel_body">
        {sitesLoading && (
          <div className="sites-grid">
            {[0, 1, 2, 3].map((i) => <div key={i} className="site skeleton-block site--skeleton" />)}
          </div>
        )}

        {!sitesLoading && sites.length === 0 && (
          <div className="panel_empty">
            <MdLocationCity className="empty_icon" />
            <div>No sights found for this destination</div>
          </div>
        )}

        {!sitesLoading && sites.length > 0 && (
          <div className="sites-grid">
            {sites.map((s) => (
              <a key={s.xid} href={s.url} target="_blank" rel="noopener noreferrer" className="site" title={s.description}>
                <div className="site-media">
                  {s.image && <img src={s.image} alt="" className="site-image" loading="lazy" />}
                  {s.rate && (
                    <span className="site-rate">
                      <MdStar /> {stars(s.rate)}
                    </span>
                  )}
                </div>
                <div className="site-info">
                  <span className="site-name">{s.name}</span>
                  {s.kind && <span className="site-kind">{s.kind}</span>}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
