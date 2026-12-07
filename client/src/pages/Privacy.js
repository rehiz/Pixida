import { Link } from "react-router-dom";
import "../css/Privacy.css";

export default function Privacy() {
  return (
    <main className="privacy_page">
      <h1>Privacy</h1>
      <h2>What Pixida stores</h2>
      <p>
        Your username, email, a hashed copy of your password, and the calendar notes, reviews and chat
        messages you write. Other users can see your username, reviews and chat messages. One cookie keeps
        you logged in for up to a day. Your assistant chat is kept in this browser until you log out.
      </p>
      <h2>What is sent to other services</h2>
      <ul>
        <li>Messages to the travel assistant go to Groq.</li>
        <li>Text you translate goes to MyMemory.</li>
        <li>
          Your searches go to SerpApi, Open-Meteo, Ticketmaster, GeoNames, OpenTripMap and Wikimedia. Pixida
          does not send them your name or email.
        </li>
        <li>
          Your browser loads fonts from Google and pictures from the sites that host them, so those sites see
          your IP address.
        </li>
      </ul>
      <p>Please don't put sensitive information in the assistant or the translator.</p>
      <h2>Deleting your data</h2>
      <p>
        Open the menu at the top right and choose Delete account. This permanently removes your account,
        notes, reviews and chat messages.
      </p>
      <Link to="/home">Back to Pixida</Link>
    </main>
  );
}
