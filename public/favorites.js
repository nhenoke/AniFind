async function loadFavorites() {
    let container = document.getElementById('favoriteAnime');
    let status = document.getElementById('favoriteStatus');
    container.innerHTML = '';

    try {
        let favorites = await getData('/api/favorites', {
            headers: { 'x-user-id': getUserId() }
        });
        favorites.forEach((anime) => {
            container.appendChild(createAnimeCard(anime, true));
        });

        if (favorites.length > 0) {
            status.textContent = '';
        } else {
            status.textContent = 'You have no saved anime yet. Find anime on the Home page.';
        }
    } catch (error) {
        status.textContent = error.message;
    }
}

async function removeFavorite(animeId) {
    // Asks the user before removing an anime
    let result = await Swal.fire({
        title: 'Remove this anime?',
        text: 'You can always save it again later.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Remove',
        confirmButtonColor: '#b93b46'
    });
    if (!result.isConfirmed) {
        return;
    }
    try {
        await getData('/api/favorites/' + animeId, {
            method: 'DELETE',
            headers: { 'x-user-id': getUserId() }
        });
        // Reloads the favorites list after removing an anime
        await loadFavorites();
        Swal.fire('Removed!', 'Anime removed from your favorites.', 'success');
    } catch (error) {
        Swal.fire('Unable to remove', error.message, 'error');
    }
}

window.onload = loadFavorites;
