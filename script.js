const audio = document.getElementById('audio');
const grid = document.getElementById('songGrid');
const cover = '/music/Christmas With the Robinsons by Firelight.png';

// Filenames must match the uploaded files exactly, including spaces and (1)/(2).
const tracks = [
  ['All I Want for Christmas Is', 'All I Want for Christmas Is (1).mp3'],
  ['Candlelit Christmas Eve', 'Candlelit Christmas Eve.mp3'],
  ['Christmas Is A Feeling', 'Christmas Is A Feeling.mp3'],
  ['Christmas Is Calling Me Home', 'Christmas Is Calling Me Home (2).mp3'],
  ['Christmas with the Robinsons', 'Christmas with the Robinsons.mp3'],
  ["Don't Open It Yet", "Don't Open It Yet.mp3"],
  ['He Called You Dad', 'He Called You Dad (1).mp3'],
  ['Mrs. and Mr. Robinson', 'Mrs. and Mr. Robinson.mp3'],
  ['Sleep in Heavenly Peace', 'Sleep in Heavenly Peace.mp3'],
  ['This Christmas Night', 'This Christmas Night.mp3'],
  ['Merry Christmas, Grandma','Merry Christmas, Grandma.mp3']
];
const songs = tracks.map(([title, filename], index) => ({
  id: index + 1, title, artist: 'Christmas Collection',
  src: '/music/' + encodeURIComponent(filename), cover
}));
let current = -1;
let shuffle = false;
let repeat = false;
const favorites = new Set();
const playlists = {};
let currentPage = 'home';
let currentPlaylist = null;
let visibleSongs = [...songs];
const localSongs = [];
const el = id => document.getElementById(id);
const setText = (id, value) => { if (el(id)) el(id).textContent = value; };
const bind = (id, event, handler) => { if (el(id)) el(id).addEventListener(event, handler); };
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}
function render(list = songs) {
  visibleSongs = [...list];
  if (!grid) return;
  grid.replaceChildren();
  setText('songCount', list.length + ' songs');
  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No songs found.';
    grid.append(empty);
    return;
  }
  list.forEach(song => {
    const card = document.createElement('div');
    card.className = 'song-card';
    const image = document.createElement('img');
    image.src = song.cover;
    image.alt = song.title;
    const title = document.createElement('h3');
    title.textContent = song.title;
    const artist = document.createElement('p');
    artist.textContent = song.artist;
    const heart = document.createElement('button');
    heart.type = 'button';
    heart.className = 'card-heart';
    heart.textContent = favorites.has(song.id) ? '♥' : '♡';
    heart.addEventListener('click', event => {
      event.stopPropagation();
      toggleFavorite(song);
      render(visibleSongs);
    });
    card.append(image, title, artist, heart);
    card.addEventListener('click', () => playSong(song));
    grid.append(card);
  });
}
function updatePlayButton(playing) {
  setText('playButton', playing ? 'Ⅱ' : '▶');
  if (el('playerCover')) {
    el('playerCover').classList.toggle('spin', playing);
    el('playerCover').classList.toggle('paused', !playing);
  }
}
function playSong(song) {
  if (!audio) return;
  current = songs.indexOf(song);
  if (current < 0) return;
  audio.src = song.src;
  setText('playerTitle', song.title);
  setText('playerArtist', song.artist);
  if (el('playerCover')) el('playerCover').src = song.cover;
  setText('likeCurrent', favorites.has(song.id) ? '♥' : '♡');
  audio.play().catch(error => {
    console.error('Playback error:', song.src, error);
    updatePlayButton(false);
    alert('Unable to play: ' + song.title + '. Check that the MP3 is uploaded to the music folder with the exact filename.');
  });
  render(visibleSongs);
}
function togglePlay() {
  if (!audio) return;
  if (current < 0) { if (songs.length) playSong(songs[0]); return; }
  if (audio.paused) audio.play().catch(error => { console.error(error); updatePlayButton(false); });
  else audio.pause();
}
function next() {
  if (!songs.length) return;
  let index;
  if (shuffle && songs.length > 1) {
    do { index = Math.floor(Math.random() * songs.length); } while (index === current);
  } else index = (current + 1) % songs.length;
  playSong(songs[index]);
}
function previous() {
  if (!audio || !songs.length) return;
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  playSong(songs[(current - 1 + songs.length) % songs.length]);
}
bind('playButton', 'click', togglePlay);
bind('nextButton', 'click', next);
bind('previousButton', 'click', previous);
bind('shuffleButton', 'click', () => {
  shuffle = !shuffle;
  el('shuffleButton').classList.toggle('active', shuffle);
});
bind('repeatButton', 'click', () => {
  repeat = !repeat;
  el('repeatButton').classList.toggle('active', repeat);
});
if (audio) {
  audio.volume = 0.8;
  audio.addEventListener('play', () => updatePlayButton(true));
  audio.addEventListener('pause', () => updatePlayButton(false));
  audio.addEventListener('ended', () => {
    if (repeat) { audio.currentTime = 0; audio.play().catch(console.error); }
    else next();
  });
  const updateTime = () => {
    if (el('progress')) el('progress').value = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration * 100 : 0;
    setText('currentTime', formatTime(audio.currentTime));
    setText('duration', formatTime(audio.duration));
  };
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('loadedmetadata', updateTime);
}
bind('progress', 'input', event => {
  if (audio && Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number(event.target.value) / 100 * audio.duration;
});
bind('volume', 'input', event => {
  if (audio) audio.volume = Math.min(1, Math.max(0, Number(event.target.value) || 0));
});
function toggleFavorite(song) {
  if (favorites.has(song.id)) favorites.delete(song.id);
  else favorites.add(song.id);
  if (current >= 0) setText('likeCurrent', favorites.has(songs[current].id) ? '♥' : '♡');
}
bind('likeCurrent', 'click', () => {
  if (current >= 0) { toggleFavorite(songs[current]); render(visibleSongs); }
});
bind('upload', 'change', event => {
  [...event.target.files].forEach(file => {
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a)$/i.test(file.name)) return;
    const song = {
      id: 'local-' + Date.now() + '-' + Math.random(),
      title: file.name.replace(/\.[^.]+$/, ''),
      artist: 'Local Upload', src: URL.createObjectURL(file), cover, local: true
    };
    songs.push(song);
    localSongs.push(song);
  });
  showPage('library');
  event.target.value = '';
});
function createPlaylist() {
  const name = prompt('Enter your playlist name:')?.trim();
  if (!name) return;
  if (Object.prototype.hasOwnProperty.call(playlists, name)) { alert('This playlist already exists.'); return; }
  playlists[name] = [];
  updatePlaylistMenu();
  openPlaylist(name);
}
function updatePlaylistMenu() {
  const menu = el('playlistMenu');
  if (!menu) return;
  menu.replaceChildren();
  Object.keys(playlists).forEach(name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'playlist-link';
    button.textContent = '♫ ' + name;
    button.addEventListener('click', () => openPlaylist(name));
    menu.append(button);
  });
}
function openPlaylist(name) {
  if (!Object.prototype.hasOwnProperty.call(playlists, name)) return;
  currentPage = 'playlist'; currentPlaylist = name;
  setText('pageTitle', name);
  setText('sectionTitle', 'Playlist Songs');
  render(playlists[name]);
}
bind('createPlaylist', 'click', createPlaylist);
if (grid) grid.addEventListener('contextmenu', event => {
  const card = event.target.closest('.song-card');
  if (!card) return;
  event.preventDefault();
  const song = visibleSongs[[...grid.children].indexOf(card)];
  if (!song) return;
  const names = Object.keys(playlists);
  if (!names.length) { alert('Create a playlist first.'); return; }
  const name = prompt('Enter playlist name:\n' + names.join(', '))?.trim();
  if (name && Object.prototype.hasOwnProperty.call(playlists, name)) {
    if (!playlists[name].some(item => item.id === song.id)) playlists[name].push(song);
    alert('Song added to ' + name);
    if (currentPage === 'playlist' && currentPlaylist === name) render(playlists[name]);
  }
});
function showPage(page) {
  currentPage = page; currentPlaylist = null;
  document.querySelectorAll('.nav').forEach(button => button.classList.toggle('active', button.dataset.page === page));
  if (el('search')) el('search').value = '';
  if (page === 'home') {
    setText('pageTitle', 'Discover Music'); setText('sectionTitle', 'Your Music'); render(songs);
  } else if (page === 'library') {
    setText('pageTitle', 'Music Library'); setText('sectionTitle', 'All Songs'); render(songs);
  } else if (page === 'favorites') {
    setText('pageTitle', 'Favorites'); setText('sectionTitle', 'Liked Songs');
    render(songs.filter(song => favorites.has(song.id)));
  }
}
document.querySelectorAll('.nav').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
bind('search', 'input', event => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) { showPage(currentPage === 'playlist' ? 'library' : currentPage); return; }
  setText('pageTitle', 'Search Results');
  render(songs.filter(song => song.title.toLowerCase().includes(query) || song.artist.toLowerCase().includes(query)));
});
updatePlaylistMenu();
render(songs);
console.log('Christmas Music Player Loaded!', songs.length + ' songs available.');
