
# AniFind Developer Manual

## Project Structure

AniFind uses the Week 13 Express template, with `index.js` as the server entry point, `public/` for front-end files, and `vercel.json` for deployment.

File | Purpose
---|---
`index.js` | Express routes and connections to Tenrai and Supabase
`public/index.html` | Home page and anime search
`public/favorites.html` | Saved anime
`public/about.html` | Project information
`public/help.html` | User instructions
`public/anime.js` | Shared card creation, details, and save functions
`public/home.js` | Home page data loading and search
`public/favorites.js` | Load and remove favorites
`public/style.css` | Shared styling
`docs/database.sql` | Supabase table setup
`vercel.json` | Vercel configuration from the Week 13 template

## Installation

Node.js version 22 or higher is required. Navigate to the project folder and run:

```bash
npm install
cp .env.example .env
```

Next, create a Supabase project and open its SQL Editor, where you can paste and run the contents of `docs/database.sql`. This creates a database table that stores anime IDs, titles, cover image URLs, scores, episode counts, genres, and the date each item was added. The combination of `user_id` and `anime_id` must be unique so that each browser can only save a particular anime once.

Copy your Supabase project URL and secret API key (or legacy `service_role` key) and store these values in your `.env` file as `SUPABASE_URL` and `SUPABASE_KEY`. The server-side Express application uses these credentials to communicate with Supabase through its SDK. Keep Row Level Security enabled so that ordinary public API keys cannot access the favorites table. Never place the secret key in the `public/` folder or commit it to GitHub.

To start the server, run:

```bash
npm start
```

Then navigate to `http://localhost:3000`. Do not use Live Server because Express serves the HTML files and backend routes. Running `npm run dev` starts the same application with Nodemon.

## Application Data Flow

Express receives requests made through `fetch()` in the browser. It requests anime information from the Tenrai API (`https://api.tenrai.org/v1`) or reads and updates entries in the favorites table in Supabase. The front end displays the returned JSON data using JavaScript and DOM methods. Swiper powers the top-anime carousel, while SweetAlert2 displays anime details, save notifications, and removal confirmations. Bootstrap Icons provides the icons used throughout the website.

The original proposal used Jikan. During API testing, I switched to Tenrai because Jikan requests stopped responding. Tenrai provides the anime information and endpoints needed for this project, and its public endpoints do not require an API key. The API documentation is available at https://api.tenrai.org/documentation.

## Backend API

### GET /api/anime

Gets anime data based on the `search` (title) and `genre` (numeric genre ID) parameters. Returns up to 24 results from Tenrai. Both parameters are optional.

### GET /api/top

Returns up to 12 top-ranked anime records from Tenrai.

### GET /api/airing

Returns up to 12 anime records from the current season using airing-related filters through Tenrai.

### GET /api/genres

Returns the list of anime genres and their IDs.

### GET /api/anime/:id

Accepts a numeric MyAnimeList anime ID and returns the details of that anime.

### GET /api/favorites

Gets the saved favorites associated with the browser ID provided in the `x-user-id` header. Returns an array of database rows.

### POST /api/favorites

Accepts the `x-user-id` header and a JSON body containing a numeric `animeId`. Gets the anime details from Tenrai and saves the relevant fields to Supabase. Returns the inserted record as an array with HTTP status 201. If the favorite already exists, it returns status 409.

### DELETE /api/favorites/:id

Accepts the `x-user-id` header and a numeric anime ID. Deletes the matching favorite for that browser and returns a confirmation message.

Favorites are saved using a randomly generated browser ID stored in `localStorage`. The browser ID separates favorites but does not authenticate users. Database credentials are kept on the server. If an API request fails, the server returns a JSON message with an HTTP status code.

## Testing

There is no automated test suite for this project. Once Supabase is configured, run the server using `npm start` and test the following manually on localhost and later on Vercel.

1. Check the Home page to make sure the top-anime carousel, genres, and current-season cards load from the backend.
2. Search for Naruto. Try searching by genre alone and together with a title.
3. Open the anime details and check the score, episode count, status, genres, and synopsis.
4. Add an anime to favorites and check that it appears in Supabase and on the Favorites page. Refresh the page and make sure it is still there.
5. Try adding the same anime again and make sure an error appears instead of a duplicate entry.
6. Remove a favorite and make sure it disappears from both the page and the database.
7. Check the About and Help pages and test all navigation links.
8. Repeat the main workflows in Chrome, Safari, and Firefox. Check the responsive layout in a narrow browser window.

## Deployment

Create a public GitHub repository. Push the project files, excluding `.env` and `node_modules/`. Import the repository into Vercel using the project root and the included `vercel.json` file. Select Node.js 22 or a newer supported runtime. Set the environment variables `SUPABASE_URL` and `SUPABASE_KEY`. After deploying, visit the generated URL and repeat the manual tests. Never expose the Supabase secret key.

## Known Limitations and Roadmap

Since Tenrai is an external service, there may occasionally be issues with missing data, rate limiting, or downtime. Search is limited to the first 24 results. Favorites are stored per browser and are not synchronized across devices. Future improvements could include automated tests, user authentication, more filters, pagination, and recommendations. AniFind provides anime information and does not stream episodes.