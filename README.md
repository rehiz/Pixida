# Pixida — all-in-one travel planner

Search a route once and get flights, the weather forecast, top sights and live events for your stay on a single dashboard. It also includes an AI travel assistant, a translator, a trip calendar and destination reviews.

Bachelor thesis project (CSD5314), Department of Computer Science, University of Crete.

![Search results dashboard](docs/screenshots/dashboard.jpg)

## Features

- **Flight search:** outbound and return tabs; sort by best, cheapest or fastest; a direct-only filter; expandable details for each leg and layover; and a link to book.
- **Trip summary:** number of nights, temperature range and the cheapest round-trip price at a glance.
- **Weather:** a day-by-day forecast for the whole stay, with rainfall.
- **Sights:** the most popular landmarks near the city centre, with photos and links to Wikipedia.
- **Events:** concerts, games and shows during your dates. Repeat dates of the same event are grouped together.
- **AI assistant:** travel questions answered by an LLM, without leaving the page.
- **Translator:** a quick phrase translator for the destination's language.
- **Calendar:** notes saved per day for each user.
- **Reviews:** destination reviews you can filter by country and city. Authors and admins can delete them.
- **Accounts:** sign-up and login with hashed passwords (bcrypt) and JWT-protected API routes. Admins have extra rights.

| Landing | Calendar | Reviews |
| --- | --- | --- |
| ![Landing page](docs/screenshots/landing.jpg) | ![Calendar](docs/screenshots/calendar.jpg) | ![Reviews](docs/screenshots/reviews.jpg) |

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Framer Motion, react-icons, react-select |
| Backend | Node.js, Express 5 (ES modules), JWT, bcryptjs |
| Database | MongoDB Atlas with Mongoose |
| External APIs | SerpApi (Google Flights), Open-Meteo, Wikipedia & Wikidata, Ticketmaster Discovery, Groq, MyMemory, GeoNames |

## Architecture

```
React SPA  ──/api──▶  Express server  ──▶  MongoDB (users, notes, reviews)
(client/build is                       ──▶  external APIs (flights, weather,
 served by Express)                          sights, events, AI, translation)
```

- **API keys stay on the server.** The browser only talks to `/api/*` with a JWT in an HttpOnly cookie, and the Express routes call the external services.
- **Requests run in parallel.** One search starts the weather, sights, events and flight requests at the same time, and each panel shows its own loading skeleton.
- **Sights survive API outages.** The app first tries OpenTripMap if a key is configured. If that returns nothing, it falls back to Wikipedia: a nearby search ranked by 30-day page views. Separately, a slower Wikidata query runs in the background and replaces the cached list when it succeeds. Results are cached on disk for 24 hours, and Wikimedia rate limits (`429` / `Retry-After`) are respected.
- **Logins survive a page refresh.** A `ProtectedRoute` checks the login cookie with `/api/users/me` and shares the logged-in user with every page through React context, so deep links and refreshes keep working.

## Project structure

```
client/                 React app (Vite)
  src/pages/            Home, Calendar, Reviews
  src/components/       Navbar, SearchForm, FlightsPanel, Weather/Sites/Events sections, widgets
  src/css/              Page and widget styles
server/
  server.js             Express entry point (port 8000)
  routes/               One router per feature (flights, weather, siteseeing, event, ...)
  models/               Mongoose models (Users, Calendar, Reviews, Chat)
  middleware/auth.js    JWT verification
```

## Getting started

### Prerequisites
- Node.js 18 or newer (the server uses the built-in `fetch`)
- A MongoDB Atlas cluster (the free tier works)
- Free API keys: [SerpApi](https://serpapi.com), [Ticketmaster](https://developer.ticketmaster.com), [Groq](https://console.groq.com) and a [GeoNames](https://www.geonames.org/login) username

### Setup

```bash
git clone https://github.com/rehiz/Pixida.git
cd Pixida

# Install dependencies
cd client && npm install
cd ../server && npm install

# Configure environment variables
cp .env.example .env   # then fill in your keys

# Build the client (the server serves client/build)
cd ../client && npm run build

# Start the server
cd ../server && npm run dev
```

Open <http://localhost:8000>, create an account, and search a route (for example Athens → Rome).

For frontend development with hot reload, also run `npm start` in `client/`. It proxies `/api` to port 8000.

## Data sources & attribution

- Sight descriptions and photos come from [Wikipedia](https://www.wikipedia.org) and [Wikimedia Commons](https://commons.wikimedia.org) under their respective licences.
- Weather data comes from [Open-Meteo](https://open-meteo.com).
- Event data comes from the [Ticketmaster Discovery API](https://developer.ticketmaster.com).

## Author

Michalis Gnafakis — csd5314@csd.uoc.gr
