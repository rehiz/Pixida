import { MdLocationCity, MdStar } from "react-icons/md";

function stars(rate) {
  return Math.min(Math.ceil(parseInt(rate) / 1.5), 5);
}

// Wikimedia sometimes refuses a thumbnail: try the original once
function showOriginal({ currentTarget: img }) {
  if (img.dataset.retried) return;
  img.dataset.retried = "true";
  img.src = img.src.replace(/\/commons\/thumb\/(\w+\/\w+\/[^/]+)\/[^/]+$/, "/commons/$1");
}

// Picks where the photo grows from, so it stays inside the panel: from the left edge
// in the left column, the right edge in the right one, and so on
function aimGrowth({ currentTarget: site }) {
  const media = site.querySelector(".site-media");
  const photo = media.getBoundingClientRect();
  const panel = site.closest(".panel_body").getBoundingClientRect();
  const share = (gap, room) => `${Math.round(Math.min(1, Math.max(0, room > 0 ? gap / room : 0.5)) * 100)}%`;
  const pad = 12;   // .panel_body padding
  media.style.transformOrigin =
    share(photo.left - panel.left - pad, panel.width - photo.width - 2 * pad) + " " +
    share(photo.top - panel.top - pad, panel.height - photo.height - 2 * pad);
}

// The first sight is shown larger, so it gets the next standard Wikimedia size up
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
            {sites.map((s, i) => (
              <a key={s.xid} href={s.url} target="_blank" rel="noopener noreferrer" className="site" title={s.description} onMouseEnter={aimGrowth} onFocus={aimGrowth}>
                <div className="site-media">
                  {s.image && <img src={i === 0 ? s.image.replace(/([/-])330px-/, "$1500px-") : s.image} alt="" className="site-image" decoding="async" onError={showOriginal} loading={i < 12 ? "eager" : "lazy"} />}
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
