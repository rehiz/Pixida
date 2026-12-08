import { Link } from "react-router-dom";
import { FaRegCompass } from "react-icons/fa";
import "../css/Privacy.css";

const SECTIONS = [
  { id: "stored", title: "What Pixida stores" },
  { id: "shared", title: "What other services receive" },
  { id: "deleting", title: "Deleting your data" },
];

const SHARED = [
  { action: "Message the assistant", sent: "Your message and the recent conversation", to: "Groq" },
  { action: "Translate text", sent: "The text, the two languages and your IP address", to: "MyMemory" },
  { action: "Search for flights", sent: "Airports and dates", to: "SerpApi" },
  { action: "See the weather", sent: "Destination, dates and your IP address", to: "Open-Meteo" },
  { action: "See events", sent: "Destination and dates", to: "Ticketmaster" },
  { action: "See sights", sent: "Destination", to: "OpenTripMap, Wikimedia" },
  { action: "Look up a city in Reviews", sent: "The country and the letters you type", to: "GeoNames" },
  { action: "Open a page", sent: "Your IP address, to load fonts and pictures", to: "Google Fonts, picture hosts" },
];

export default function Privacy() {
  return (
    <>
      <div className="home_backdrop dim" aria-hidden="true" />
      <header className="navbar privacy_nav">
        <Link to="/home" className="logo" aria-label="Pixida home">
          <FaRegCompass />
          <span>Pixida</span>
        </Link>
        <Link to="/home" className="privacy_back">Back to Pixida</Link>
      </header>

      <main className="privacy_page">
        <div className="privacy_sheet">
          <div className="privacy_head">
            <h1>Privacy</h1>
            <p>What Pixida keeps about you, who else receives it, and how to remove it</p>
          </div>

          <nav className="privacy_route" aria-label="On this page">
            <ol>
              {SECTIONS.map((s) => (
                <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
              ))}
            </ol>
          </nav>

          <div className="privacy_body">
            <section id="stored" aria-labelledby="stored_title">
              <h2 id="stored_title">What Pixida stores</h2>
              <dl>
                <div>
                  <dt>Your account</dt>
                  <dd>Your username, your email and a hashed copy of your password. Other users can see your username on your reviews.</dd>
                </div>
                <div>
                  <dt>What you write</dt>
                  <dd>Your calendar notes, which only you can see in Pixida, and your reviews, which every user can read.</dd>
                </div>
                <div>
                  <dt>Your login</dt>
                  <dd>One cookie, which keeps you logged in for up to a day.</dd>
                </div>
                <div>
                  <dt>Assistant conversation</dt>
                  <dd>Kept in this browser, with the latest messages in the server's memory, until you log out.</dd>
                </div>
              </dl>
            </section>

            <section id="shared" aria-labelledby="shared_title">
              <h2 id="shared_title">What other services receive</h2>
              <p>
                Pixida relies on other services to answer you. It never adds your name or email to these
                requests, but anything you type yourself is sent as written.
              </p>
              <table>
                <thead>
                  <tr><th scope="col">When you</th><th scope="col">It goes to</th></tr>
                </thead>
                <tbody>
                  {SHARED.map((row) => (
                    <tr key={row.action}>
                      <th scope="row">
                        {row.action}
                        <span>{row.sent}</span>
                      </th>
                      <td>{row.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="privacy_note">Please don't put sensitive information in the assistant or the translator.</p>
            </section>

            <section id="deleting" aria-labelledby="deleting_title">
              <h2 id="deleting_title">Deleting your data</h2>
              <p>
                Log in, open the menu at the top right and choose <strong>Delete account</strong>. This
                permanently removes your account, notes and reviews. It cannot be undone.
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
