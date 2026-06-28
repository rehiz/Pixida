# Pixida - Travel Planning Application

Bachelor thesis project (CSD5314) - University of Crete, Department of Computer Science.

## Description

A full-stack MERN application that helps travelers organize their trips by integrating flight search, weather forecast, sightseeing, events, translation, and AI assistant features in a single platform.

## Tech Stack

- **Frontend**: React, React Router, Framer Motion
- **Backend**: Node.js, Express
- **Database**: MongoDB Atlas
- **External APIs**: SerpApi, Open-Meteo, OpenTripMap, Ticketmaster, MyMemory, Groq

## Installation

### Prerequisites
- Node.js v16+
- MongoDB Atlas account
- API keys for external services

### Setup

```bash
# Clone repository
git clone https://github.com/<username>/pixida.git
cd pixida

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install

# Create .env file in server/ folder
# (see .env.example for required variables)

# Build client
cd ../client
npm run build

# Run server
cd ../server
npm run dev
```

Access the app at `http://localhost:8000`

## Author

Michalis Gnafakis - csd5314@csd.uoc.gr