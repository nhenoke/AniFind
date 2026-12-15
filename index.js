const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);
const apiUrl = 'https://api.tenrai.org/v1';

app.get('/', (req, res) => {
    res.sendFile('public/index.html', { root: __dirname });
});
// Gets anime data from Tenrai
async function getAnimeData(path, res) {
    try {
        const response = await fetch(apiUrl + path);
        if (!response.ok) {
            res.status(response.status).json({ message: 'Unable to retrieve anime data. Please try again.' });
            return;
        }
        const data = await response.json();
        res.json(data.data);
    } catch (error) {
        res.status(502).json({ message: 'Unable to connect to the anime API. Please try again.' });
    }
}

app.get('/api/anime', async (req, res) => {
    let search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    let genre = typeof req.query.genre === 'string' ? req.query.genre : '';
    let path = '/anime?sfw=true&limit=24';
    if (search !== '') {
        path += '&q=' + encodeURIComponent(search);
    }
    if (/^\d+$/.test(genre)) {
        path += '&genres=' + genre;
    }
    await getAnimeData(path, res);
});

app.get('/api/top', async (req, res) => {
    await getAnimeData('/top/anime?sfw=true&limit=12', res);
});

app.get('/api/airing', async (req, res) => {
    await getAnimeData('/seasons/now?sfw=true&status=airing&continuing=true&limit=12', res);
});

app.get('/api/genres', async (req, res) => {
    await getAnimeData('/genres/anime?filter=genres&sfw=true', res);
});

app.get('/api/anime/:id', async (req, res) => {
    if (!/^\d+$/.test(req.params.id)) {
        res.status(400).json({ message: 'Invalid anime ID.' });
        return;
    }
    await getAnimeData('/anime/' + req.params.id, res);
});

// Checks whether the browser has a valid favorites ID
function isValidUserId(userId) {
    const pattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
    return typeof userId === 'string' && pattern.test(userId);
}

app.get('/api/favorites', async (req, res) => {
    if (!isValidUserId(req.headers['x-user-id'])) {
        res.status(400).json({ message: 'Missing or invalid favorites ID.' });
        return;
    }

    const { data, error } = await supabase
        .from('favorites')
        .select()
        .eq('user_id', req.headers['x-user-id'])
        .order('created_at', { ascending: false });

    if (error) {
        res.status(500).json({ message: 'Unable to load favorites.' });
    } else {
        res.json(data);
    }
});

app.post('/api/favorites', async (req, res) => {
    if (!isValidUserId(req.headers['x-user-id'])) {
        res.status(400).json({ message: 'Missing or invalid favorites ID.' });
        return;
    }

    let animeId = Number(req.body?.animeId);
    if (!Number.isInteger(animeId) || animeId < 1) {
        res.status(400).json({ message: 'Invalid anime ID.' });
        return;
    }

    try {
        // Gets the anime information before saving it to Supabase
        const response = await fetch(apiUrl + '/anime/' + animeId);
        if (!response.ok) {
            res.status(502).json({ message: 'Unable to retrieve anime information.' });
            return;
        }
        const result = await response.json();
        const anime = result.data;
        const { data, error } = await supabase
            .from('favorites')
            .insert([{
                user_id: req.headers['x-user-id'],
                anime_id: anime.mal_id,
                title: anime.title,
                image: anime.images?.jpg?.image_url || '',
                score: anime.score,
                episodes: anime.episodes,
                genres: (anime.genres || []).map((genre) => genre.name).join(', ')
            }])
            .select();
        // Checks if the anime is already saved
        if (error && error.code === '23505') {
            res.status(409).json({ message: 'This anime is already in your favorites.' });
        } else if (error) {
            res.status(500).json({ message: 'Unable to save favorite.' });
        } else {
            res.status(201).json(data);
        }
    } catch (error) {
        res.status(502).json({ message: 'Unable to save anime. Please try again.' });
    }
});

app.delete('/api/favorites/:id', async (req, res) => {
    if (!isValidUserId(req.headers['x-user-id'])) {
        res.status(400).json({ message: 'Missing or invalid favorites ID.' });
        return;
    }

    if (!/^\d+$/.test(req.params.id)) {
        res.status(400).json({ message: 'Invalid anime ID.' });
        return;
    }

    const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', req.headers['x-user-id'])
        .eq('anime_id', req.params.id);

    if (error) {
        res.status(500).json({ message: 'Unable to remove favorite.' });
    } else {
        res.json({ message: 'Favorite removed.' });
    }
});

// Starts the server when running index.js directly
if (require.main === module) {
    app.listen(port, () => {
        console.log('App is available on port: ' + port);
    });
}
// Exports the app for Vercel
module.exports = app;
