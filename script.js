
const audio = document.getElementById("audio");

// ========================================
// CHRISTMAS MUSIC LIBRARY
// ========================================

const songs = [
  {
    id: 1,
    title: "All I Want for Christmas Is",
    artist: "Christmas Collection",
    src: "/music/All%20I%20Want%20for%20Christmas%20Is.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 2,
    title: "Candlelit Christmas Eve",
    artist: "Christmas Collection",
    src: "/music/Candlelit%20Christmas%20Eve.mp3",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 3,
    title: "Christmas Is A Feeling",
    artist: "Christmas Collection",
    src: "/music/Christmas%20Is%20A%20Feeling.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 4,
    title: "Christmas Is Calling Me Home",
    artist: "Christmas Collection",
    src: "/music/Christmas%20Is%20Calling%20Me%20Home%20%282%29.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 5,
    title: "Christmas with the Robinsons",
    artist: "Christmas Collection",
    src: "/music/Christmas%20with%20the%20Robinsons.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 6,
    title: "Don't Open It Yet",
    artist: "Christmas Collection",
    src: "/music/Don't%20Open%20It%20Yet.mp3",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 7,
    title: "He Called You Dad",
    artist: "Christmas Collection",
    src: "/music/He%20Called%20You%20Dad%20%281%29.mp3",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 8,
    title: "Merry Christmas, Grandma",
    artist: "Christmas Collection",
    src: "/music/Merry%20Christmas%2C%20Grandma.mp3",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 9,
    title: "Mrs. and Mr. Robinson",
    artist: "Christmas Collection",
    src: "/music/Mrs.%20and%20Mr.%20Robinson.mp3",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 10,
    title: "Sleep in Heavenly Peace",
    artist: "Christmas Collection",
    src: "/music/Sleep%20in%20Heavenly%20Peace.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  },
  {
    id: 11,
    title: "This Christmas Night",
    artist: "Christmas Collection",
    src: "/music/This%20Christmas%20Night.wav",
    cover: "/music/christmas_with_the_robinsons_3000x3000.png"
  }
];

// ========================================
// PLAYER SETTINGS
// ========================================

let current = -1;
let shuffle = false;
let repeat = false;

let favorites = new Set();
let playlists = {};
let currentPage = "home";
let currentPlaylist = null;

let visibleSongs = [...songs];
let localSongs = [];

const grid = document.getElementById("songGrid");

// ========================================
// TIME FORMAT
// ========================================

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  return Math.floor(seconds / 60) + ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0");
}

// ========================================
// DISPLAY SONGS
// ========================================

function render(list = songs) {
  visibleSongs = list;
  grid.innerHTML = "";

  document.getElementById("songCount").textContent =
    list.length + " songs";

  if (!list.length) {
    grid.innerHTML =
      '<p class="empty">No songs found.</p>';
    return;
  }

  list.forEach(song => {
    const card = document.createElement("div");
    card.className = "song-card";

    const image = document.createElement("img");
    image.src = song.cover;
    image.alt = song.title;

    const title = document.createElement("h3");
    title.textContent = song.title;

    const artist = document.createElement("p");
    artist.textContent = song.artist;

    const heart = document.createElement("button");
    heart.className = "card-heart";

    heart.textContent =
      favorites.has(song.id) ? "♥" : "♡";

    heart.onclick = event => {
      event.stopPropagation();
      toggleFavorite(song);
      render(visibleSongs);
    };

    card.append(image, title, artist, heart);

    card.onclick = () => playSong(song);

    grid.append(card);
  });
}

// ========================================
// PLAY MUSIC
// ========================================

function playSong(song) {
  current = songs.indexOf(song);

  if (current === -1) return;

  audio.src = song.src;

  document.getElementById("playerTitle").textContent =
    song.title;

  document.getElementById("playerArtist").textContent =
    song.artist;

  document.getElementById("playerCover").src =
    song.cover;

  document.getElementById("likeCurrent").textContent =
    favorites.has(song.id) ? "♥" : "♡";

  audio.play().then(() => {
    updatePlayButton(true);
  }).catch(error => {
    console.error("Playback error:", error);
    updatePlayButton(false);

    alert(
      "Unable to play this song. Check the audio file and its URL."
    );
  });

  render(visibleSongs);
}

// ========================================
// PLAY / PAUSE
// ========================================

function updatePlayButton(playing) {
  document.getElementById("playButton").textContent =
    playing ? "Ⅱ" : "▶";

  document.getElementById("playerCover").classList.toggle(
    "spin",
    playing
  );

  document.getElementById("playerCover").classList.toggle(
    "paused",
    !playing
  );
}

function togglePlay() {
  if (current === -1) {
    if (songs.length) playSong(songs[0]);
    return;
  }

  if (audio.paused) {
    audio.play().catch(() => updatePlayButton(false));
  } else {
    audio.pause();
  }
}

// ========================================
// NEXT / PREVIOUS
// ========================================

function next() {
  if (!songs.length) return;

  let nextIndex;

  if (shuffle && songs.length > 1) {
    do {
      nextIndex = Math.floor(Math.random() * songs.length);
    } while (nextIndex === current);
  } else {
    nextIndex = (current + 1) % songs.length;
  }

  playSong(songs[nextIndex]);
}

function previous() {
  if (!songs.length) return;

  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  const previousIndex =
    (current - 1 + songs.length) % songs.length;

  playSong(songs[previousIndex]);
}

document.getElementById("playButton").onclick = togglePlay;
document.getElementById("nextButton").onclick = next;
document.getElementById("previousButton").onclick = previous;

// ========================================
// SHUFFLE / REPEAT
// ========================================

document.getElementById("shuffleButton").onclick = () => {
  shuffle = !shuffle;

  document.getElementById("shuffleButton")
    .classList.toggle("active", shuffle);
};

document.getElementById("repeatButton").onclick = () => {
  repeat = !repeat;

  document.getElementById("repeatButton")
    .classList.toggle("active", repeat);
};

// ========================================
// AUDIO EVENTS
// ========================================

audio.addEventListener("play", () => {
  updatePlayButton(true);
});

audio.addEventListener("pause", () => {
  updatePlayButton(false);
});

audio.addEventListener("ended", () => {
  if (repeat) {
    audio.currentTime = 0;
    audio.play();
  } else {
    next();
  }
});

audio.addEventListener("timeupdate", () => {
  document.getElementById("progress").value =
    audio.duration
      ? (audio.currentTime / audio.duration) * 100
      : 0;

  document.getElementById("currentTime").textContent =
    formatTime(audio.currentTime);

  document.getElementById("duration").textContent =
    formatTime(audio.duration);
});

// ========================================
// MUSIC PROGRESS BAR
// ========================================

document.getElementById("progress").oninput = event => {
  if (audio.duration) {
    audio.currentTime =
      (event.target.value / 100) * audio.duration;
  }
};

// ========================================
// VOLUME CONTROL
// ========================================

audio.volume = 0.8;

document.getElementById("volume").oninput = event => {
  audio.volume = Number(event.target.value);
};

// ========================================
// FAVORITES
// ========================================

function toggleFavorite(song) {
  if (favorites.has(song.id)) {
    favorites.delete(song.id);
  } else {
    favorites.add(song.id);
  }

  document.getElementById("likeCurrent").textContent =
    favorites.has(song.id) ? "♥" : "♡";
}

document.getElementById("likeCurrent").onclick = () => {
  if (current >= 0) {
    toggleFavorite(songs[current]);
    render(visibleSongs);
  }
};

// ========================================
// UPLOAD YOUR OWN MUSIC
// ========================================

document.getElementById("upload").onchange = event => {
  [...event.target.files].forEach(file => {
    if (!file.type.startsWith("audio/")) return;

    const song = {
      id: Date.now() + Math.random(),

      title: file.name.replace(/\.[^.]+$/, ""),

      artist: "Local Upload",

      src: URL.createObjectURL(file),

      cover:
        "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400",

      local: true
    };

    songs.push(song);
    localSongs.push(song);
  });

  showPage("library");
  event.target.value = "";
};

// ========================================
// CREATE CUSTOM PLAYLISTS
// ========================================

function createPlaylist() {
  const name = prompt("Enter your playlist name:");

  if (!name || !name.trim()) return;

  if (playlists[name]) {
    alert("This playlist already exists.");
    return;
  }

  playlists[name] = [];

  updatePlaylistMenu();
  openPlaylist(name);
}

function updatePlaylistMenu() {
  const menu = document.getElementById("playlistMenu");

  menu.innerHTML = "";

  Object.keys(playlists).forEach(name => {
    const button = document.createElement("button");

    button.className = "playlist-link";
    button.textContent = "♫ " + name;

    button.onclick = () => openPlaylist(name);

    menu.append(button);
  });
}

function openPlaylist(name) {
  currentPage = "playlist";
  currentPlaylist = name;

  document.getElementById("pageTitle").textContent = name;

  document.getElementById("sectionTitle").textContent =
    "Playlist Songs";

  render(playlists[name]);
}

document.getElementById("createPlaylist").onclick =
  createPlaylist;

// ========================================
// ADD SONGS TO PLAYLISTS
// ========================================

grid.addEventListener("contextmenu", event => {
  const card = event.target.closest(".song-card");

  if (!card) return;

  event.preventDefault();

  const song =
    visibleSongs[
      [...grid.children].indexOf(card)
    ];

  if (!song) return;

  const names = Object.keys(playlists);

  if (!names.length) {
    alert("Create a playlist first.");
    return;
  }

  const name = prompt(
    "Enter playlist name:\n" + names.join(", ")
  );

  if (playlists[name]) {
    if (!playlists[name].some(item => item.id === song.id)) {
      playlists[name].push(song);
    }

    alert("Song added to " + name);
  }
});

// ========================================
// NAVIGATION
// ========================================

function showPage(page) {
  currentPage = page;
  currentPlaylist = null;

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  document.getElementById("search").value = "";

  if (page === "home") {
    document.getElementById("pageTitle").textContent =
      "Discover Music";

    document.getElementById("sectionTitle").textContent =
      "Your Music";

    render(songs);

  } else if (page === "library") {
    document.getElementById("pageTitle").textContent =
      "Music Library";

    document.getElementById("sectionTitle").textContent =
      "All Songs";

    render(songs);

  } else if (page === "favorites") {
    document.getElementById("pageTitle").textContent =
      "Favorites";

    document.getElementById("sectionTitle").textContent =
      "Liked Songs";

    render(songs.filter(song =>
      favorites.has(song.id)
    ));
  }
}

document.querySelectorAll(".nav").forEach(button => {
  button.onclick = () => showPage(button.dataset.page);
});

// ========================================
// SEARCH MUSIC
// ========================================

document.getElementById("search").addEventListener(
  "input",
  event => {
    const query = event.target.value.toLowerCase();

    const results = songs.filter(song =>
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query)
    );

    document.getElementById("pageTitle").textContent =
      "Search Results";

    render(results);
  }
);

// ========================================
// INITIALIZE WEBSITE
// ========================================

updatePlaylistMenu();
render(songs);

console.log("Christmas Music Player Loaded!");
console.log(songs.length + " songs available.");
