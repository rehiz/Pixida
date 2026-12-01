import { MdLocationCity } from "react-icons/md";

export default function SitesSection({sites,sitesLoading}){
    return(
        <div className="siteseeing-div">
      <h2 className="section_title"><MdLocationCity className="section_icon" />Must-visit locations</h2>
      {sitesLoading && (
        <div className="skeleton-card">
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      )}
      <div className="sites-list">
        {sites.map((s) => (
          <a key={s.xid} href={s.url} target="_blank" rel="noopener noreferrer" className="site">
            {s.image && <img src={s.image} alt="" className="site-image" loading="lazy" />}
            <div className="site-info">
              <span className="site-name">{s.name}</span>
              <div className="site-meta">
                <span className="site-kind">{s.kind}</span>
                {s.rate && (
                  <span className="site-rate">
                    {"\u2605".repeat(Math.min(Math.ceil(parseInt(s.rate) / 1.5), 5))}
                  </span>
                )}
              </div>
              {s.description && <p className="site-desc">{s.description.slice(0, 120)}...</p>}
            </div>
          </a>
        ))}
      </div>
    </div>
    );
}