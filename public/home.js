async function loadGenres() {
    try {
        let genres = await getData('/api/genres');
        let select = document.getElementById('genre');
        genres.forEach((genre) => {
            let option = document.createElement('option');
            option.value = genre.mal_id;
            option.textContent = genre.name;
            select.appendChild(option);
        });
    } catch (error) {
        document.getElementById('genreStatus').textContent = 'Unable to load genres. You can still search by title.';
    }
}

async function loadTopAnime() {
    try {
        let anime = await getData('/api/top');
        let container = document.getElementById('topAnime');
        anime.forEach((title) => {
            let slide = document.createElement('div');
            slide.className = 'swiper-slide';
            slide.appendChild(createAnimeCard(title, false));
            container.appendChild(slide);
        });
        document.getElementById('topStatus').textContent = anime.length ? '' : 'No top anime found.';
        new Swiper('.swiper', {
            slidesPerView: 1,
            spaceBetween: 16,
            watchSlidesProgress: true, // Tracks which slides are currently visible
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            // Changes the number of visible cards depending on screen size
            breakpoints: {
                560: { slidesPerView: 2 },
                850: { slidesPerView: 3 },
                1100: { slidesPerView: 4 }
            }
        });
    } catch (error) {
        document.getElementById('topStatus').textContent = error.message;
    }
}

async function loadAiringAnime() {
    try {
        let anime = await getData('/api/airing');
        let container = document.getElementById('airingAnime');
        anime.forEach((title) => {
            container.appendChild(createAnimeCard(title, false));
        });
        document.getElementById('airingStatus').textContent = anime.length ? '' : 'No current-season anime found.';
    } catch (error) {
        document.getElementById('airingStatus').textContent = error.message;
    }
}

async function searchAnime() {
    let search = document.getElementById('search').value.trim();
    let genre = document.getElementById('genre').value;
    let results = document.getElementById('searchResults');
    let status = document.getElementById('searchStatus');
    document.getElementById('searchSection').hidden = false;
    results.innerHTML = '';
    status.textContent = 'Searching...';

    try {
        let anime = await getData('/api/anime?search=' + encodeURIComponent(search) + '&genre=' + genre);
        anime.forEach((title) => {
            results.appendChild(createAnimeCard(title, false));
        });

        if (anime.length > 0) {
            status.textContent = 'Showing ' + anime.length + ' results.';
        } else {
            status.textContent = 'No anime found. Try another title or genre.';
        }
    } catch (error) {
        status.textContent = error.message;
    }
}

function clearSearch() {
    document.getElementById('searchForm').reset();
    document.getElementById('searchSection').hidden = true;
    document.getElementById('searchResults').innerHTML = '';
}

async function loadAnime() {
    await loadGenres();
    await loadTopAnime();
    await loadAiringAnime();
}

window.onload = loadAnime;
