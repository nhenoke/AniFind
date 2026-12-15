
# AniFind

AniFind is a website that allows people to find and choose anime. Users can search for anime by name, filter by genre, browse top-ranked and currently airing anime, view information about each title, and add anime to a favorites list for easy access. The site uses the Tenrai API for anime information and Supabase for storing favorites.

## Live Website

https://ani-find-eight.vercel.app

## Target Browsers

The site is designed for current versions of Google Chrome, Safari, Microsoft Edge, and Firefox on desktop. The layout also adapts to smaller screens, including Safari on iOS and Chrome on Android. HTTPS (or localhost) and browser storage are required for the favorites feature.

## Developer Manual

[Full developer manual](docs/DeveloperManual.md)

### Installation and Running the Application

1. Install Node.js 22 or higher and npm.
2. Clone the GitHub repository and open the project directory in Terminal.
3. Run `npm install` to install the dependencies.
4. Set up a Supabase project and execute the SQL in [docs/database.sql](docs/database.sql) in the SQL Editor.
5. Copy `.env.example` to `.env` and replace the values with your Supabase project URL and a server-side secret key (or legacy `service_role` key). Never commit the `.env` file.
6. Run `npm start` and visit `http://localhost:3000`. Use `npm run dev` if you want Nodemon to automatically restart the server when the code changes.

### Backend API Endpoints

Method and endpoint | Purpose
---|---
`GET /api/anime?search=Naruto&genre=1` | Searches for anime by title, genre, or both through Tenrai. Either filter can be omitted.
`GET /api/top` | Gets top-ranked anime.
`GET /api/airing` | Gets anime from the current season using airing-related filters.
`GET /api/genres` | Gets genre names and IDs.
`GET /api/anime/:id` | Gets details about a specific anime.
`GET /api/favorites` | Gets the browser's favorites from Supabase.
`POST /api/favorites` | Adds an anime to Supabase. JSON body: `{"animeId": 20}`.
`DELETE /api/favorites/:id` | Removes an anime from favorites using its MyAnimeList ID.

The three favorites endpoints require the `x-user-id` header containing the randomly generated UUID for the browser. The other endpoints get anime information from Tenrai. All application data is fetched through the Express backend.

### Tests

There is no automated test suite for this project. To test manually, run `npm start` and follow the [manual test checklist](docs/DeveloperManual.md#testing) to check Tenrai, Supabase, browser compatibility, and deployment.

### Deployment

Create a public GitHub repository, push the project files, and import the repository into Vercel. Use the project root and the provided Week 13 `vercel.json`. Set the environment variables `SUPABASE_URL` and `SUPABASE_KEY` in the Vercel project and deploy. Make sure to test the deployed URL before submitting.

### Known Limitations and Future Development

- Tenrai may have issues with missing fields, rate limiting, or downtime.
- Search returns up to 24 matches. The top and current-season sections return up to 12 titles each.
- Favorites are saved using a browser ID stored in `localStorage` instead of user accounts. Clearing browser storage or using a different browser will create a new favorites list.
- Possible future improvements include account-based favorites, pagination, more filters, and recommendations.

For more information, see the [Developer Manual](docs/DeveloperManual.md).