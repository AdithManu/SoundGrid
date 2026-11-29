# SoundGrid

A web based platform application for musicians to organize their songs, manage setlists, and keep track of song information

**Live site:** https://soundgrid-app.web.app

**SoundGrid demo video:** https://youtu.be/3yPLr7dc8Ag

## About the Project

Musicians often struggle to coordinate jam sessions, organize gig setlists, and keep track of songs, including their tunings, tempos, arrangements, and individual parts. Currently, most musicians use applications such as spreadsheets, messaging apps, and separate music applications, making collaboration unnecessarily difficult.

SoundGrid aims to solve this problem by incorporating these features into a single centralized platform, where band members can manage songs, organize rehearsals, share notes, and track their band's progress

## MVP Features

- **Song Library:** Create, view, update, and delete songs, with search across titles, artists, keys, and instruments
- **Song Attributes:** Store tempo (BPM), key, instruments, difficulty, and multiple notes for each song
- **Playlist Management:** Create playlists and setlists using songs from the user's song library
- **User Authentication:** Sign in with Google; each user's songs and playlists are private to their account

## Roadmap

- [x] Calendar for scheduling gigs and rehearsals, with linked setlists
- [ ] Collaborative playlists that allow multiple users or bands to manage setlists together
- [ ] Practice tracking to monitor progress toward individual practice goals

## Tech Stack

| Technology              | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| React                   | Frontend development                      |
| TypeScript              | Programming Language for the Frontend     |
| Vite                    | Development environment and build tool    |
| Chakra UI               | UI component styling                      |
| Firebase Authentication | User authentication                       |
| Cloud Firestore         | Database and data storage                 |
| Firebase Hosting        | Application/Hosting deployment            |
| React Router            | Website navigation                        |
| Git & GitHub            | Version control and repository management |

## Database Schema

Each user's data is stored under their user ID in Firebase Firestore:

```text
users/{uid}/
├── songs/{songId}        title, artist, key, bpm, difficulty, instruments[], notes[], createdAt, updatedAt
├── playlists/{playlistId} name, songIds[], createdAt, updatedAt
└── events/{eventId}      title, type, startsAt, location, playlistId, notes, createdAt, updatedAt
```

Security policy only allow a signed-in user to read and write their own data

## Project Structure

````text
## Project Structure

```text
SoundGrid/
├── docs/
│   ├── SoundGrid - Architecture Diagram.drawio
│   ├── SoundGrid - Architecture Diagram.png
│   └── SoundGrid - Eisenhower Matrix.pdf
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/        Static assets
│   ├── components/    Navbar, dialogs, protected route, toaster
│   ├── constants/     Shared values (difficulty colors and options)
│   ├── context/       Authentication context
│   ├── data/          Mock song data for testing
│   ├── pages/         Login, Song Library, Playlists, Calendar
│   ├── services/      Firestore reads and writes
│   ├── types/         TypeScript types (Song, Playlist, BandEvent)
│   ├── App.css
│   ├── App.tsx        Routes
│   ├── firebase.ts    Firebase initialization
│   ├── index.css
│   └── main.tsx       Entry point
├── .firebaserc
├── Dockerfile
├── firebase.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
````

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- A Firebase project (made from Firebase console)

### Installation

1. Clone the repository and install dependencies:

```bash
git clone https://github.com/AdithManu/SoundGrid
cd SoundGrid
npm install
```

> `.env` is NOT in `.gitignore` and should generally never be committed, but I am making the exception for this project as it's a non-billable project and so that the TA can successfully test the app without actually needing valid firebase credentials on their own (it's free btw)

> But, highly encourage the reader, the TA, to create their own Firebase project and complete the setup I've put below this:

### Firebase Setup

1. **Create a project:** In the [Firebase Console](https://console.firebase.google.com), click **Add project**

2. **Register a web app:** Go to **Project settings → Your apps**, click the web icon (`</>`), and copy the config values into a `.env` file in the project root:

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

3. **Enable Google sign-in:** Go to **Authentication → Sign-in method**, enable **Google**, and choose a support email

4. **Create the database:** Go to **Firestore Database → Create database**, pick a location, and start in **production mode**

5. **Set security rules:** In the Firestore **Rules** tab, paste the following and click **Publish**:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

These rules ensure each user can only read and write their own songs, playlists, and events

### Running Locally

```bash
npm run dev
```

Then open the URL shown in your terminal, usually `http://localhost:5173/`

### Optional: Running with Docker

The Dockerfile runs the Vite dev server. If you're using your own Firebase credentialsd, update the `.env` file from Firebase Setup first, then build the image:

```bash
docker build -t soundgrid-dev .
```

Run it:

```bash
docker run -p 5173:5173 soundgrid-dev
```

Open `http://localhost:5173`.

### Deployment

The repo already includes `firebase.json`, so you only need to link the CLI to your Firebase project:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
```

Then build and deploy:

```bash
npm run build
firebase deploy --only hosting
```

## Project Status

Currently in **Production** and readily available to clone GitHub project and run locally with Firebase Credentials configured
