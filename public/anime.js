// Gives each browser its own ID to keep favorites separate
function getUserId() {
    let userId = localStorage.getItem('anifindUserId');
    if (!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem('anifindUserId', userId);
    }
    return userId;
}
// Fetches data from the backend and checks for errors
async function getData(url, options) {
    let response = await fetch(url, options);
    let data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong. Please try again.');
    }
    return data;
}

function createAnimeCard(anime, favorite) {
    let card = document.createElement('article');
    card.className = 'anime-card';

    let image = document.createElement('img');
    if (favorite) {
        image.src = anime.image || 'No_Image_Available.jpg';
    } else {
        image.src = anime.images?.jpg?.image_url || 'No_Image_Available.jpg';
    }
    image.alt = anime.title + ' cover';
    image.loading = 'lazy';
    // Uses the placeholder if the anime image fails to load
    image.onerror = function () {
        image.onerror = null;
        image.src = 'No_Image_Available.jpg';
    };
    card.appendChild(image);

    let info = document.createElement('div');
    info.className = 'card-info';
    let title = document.createElement('h3');
    title.textContent = anime.title;
    info.appendChild(title);

    let score = document.createElement('p');
    score.className = 'score';
    score.textContent = '★ ' + (anime.score ?? 'Not rated');
    info.appendChild(score);

    let episodes = document.createElement('p');
    episodes.textContent = (anime.episodes ?? 'Unknown') + ' episodes';
    info.appendChild(episodes);

    let genres = document.createElement('p');
    // Tenrai returns genres as an array while Supabase stores them as text
    if (favorite) {
        genres.textContent = anime.genres || 'Genre unavailable';
    } else {
        let genreNames = (anime.genres || []).map((genre) => genre.name);
        genres.textContent = genreNames.join(', ') || 'Genre unavailable';
    }
    info.appendChild(genres);

    if (!favorite && anime.status) {
        let status = document.createElement('p');
        status.textContent = anime.status;
        info.appendChild(status);
    }
    if (!favorite && anime.rank) {
        let rank = document.createElement('p');
        rank.textContent = 'Rank: #' + anime.rank;
        info.appendChild(rank);
    }

    let details = document.createElement('button');
    details.type = 'button';
    details.innerHTML = '<i class="bi bi-eye" aria-hidden="true"></i> View Details';
    details.onclick = function () {
        viewAnime(favorite ? anime.anime_id : anime.mal_id, favorite);
    };
    info.appendChild(details);

    if (favorite) {
        let remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-button';
        remove.innerHTML = '<i class="bi bi-trash" aria-hidden="true"></i> Remove';
        remove.onclick = function () {
            removeFavorite(anime.anime_id);
        };
        info.appendChild(remove);
    }
    card.appendChild(info);
    return card;
}

async function viewAnime(animeId, favorite) {
    try {
        let anime = await getData('/api/anime/' + animeId);
        let details = document.createElement('div');
        details.className = 'anime-details';
        let image = document.createElement('img');
        image.src = anime.images?.jpg?.image_url || 'No_Image_Available.jpg';
        image.alt = anime.title + ' cover';
        details.appendChild(image);

        let info = document.createElement('div');
        let fields = [
            'Score: ' + (anime.score ?? 'Not rated'),
            'Episodes: ' + (anime.episodes ?? 'Unknown'),
            'Status: ' + (anime.status || 'Unknown'),
            'Genres: ' + ((anime.genres || []).map((genre) => genre.name).join(', ') || 'Unavailable'),
            anime.synopsis || 'No synopsis available.'
        ];
        fields.forEach((field) => {
            let paragraph = document.createElement('p');
            paragraph.textContent = field;
            info.appendChild(paragraph);
        });
        details.appendChild(info);

        let result = await Swal.fire({
            titleText: anime.title,
            html: details,
            width: 720,
            showCancelButton: !favorite,
            confirmButtonText: favorite ? 'Close' : 'Save to Favorites',
            cancelButtonText: 'Close',
            confirmButtonColor: '#7952d5'
        });
        if (result.isConfirmed && !favorite) {
            await saveFavorite(animeId);
        }
    } catch (error) {
        Swal.fire('Unable to load anime', error.message, 'error');
    }
}

async function saveFavorite(animeId) {
    try {
        await getData('/api/favorites', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': getUserId()
            },
            body: JSON.stringify({ animeId: animeId })
        });
        Swal.fire('Saved!', 'Anime added to your favorites.', 'success');
    } catch (error) {
        Swal.fire('Unable to save', error.message, 'error');
    }
}
