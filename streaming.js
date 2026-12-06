//html elements
const movieRows = document.getElementById("movieRows");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const emptyMessage = document.getElementById("emptyMessage");

const modal = document.getElementById("movieModal");
const modalClose = document.getElementById("modalClose");
const myListBtn = document.getElementById("myListBtn");

let movies = [];
let myList = JSON.parse(localStorage.getItem("streamflixMyList") || "[]");
let selectedMovie = null;


//movies from json file
async function loadMovies() {
  try {
    const response = await fetch("./streaming.json");
    const data = await response.json();

    movies = data.movies;

    //get genres
    const genres = [...new Set(movies.map(movie => movie.genre))];

    genres.forEach(genre => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      genreFilter.appendChild(option);
    });

    //hero
    const featured = movies.find(movie =>
      movie.title === "Midnight Circuit"
    ) || movies[0];

    document.getElementById("heroTitle").textContent = featured.title;
    document.getElementById("heroMeta").textContent =
      `${featured.year} · ${featured.genre}`;
    document.getElementById("heroDescription").textContent =
      featured.description;

    document.querySelector(".hero").style.backgroundImage =
      `linear-gradient(to right, #000, transparent), url("${featured.poster}")`;

    document.getElementById("heroInfoBtn").onclick = () =>
      openModal(featured);

    renderMovies();

  } catch (error) {
    console.log(error);
    movieRows.textContent = "Could not load movies. Check your JSON file location.";
  }
}


//movie cards
function createCard(movie) {
  const card = document.createElement("div");
  card.className = "movie-card";

  const image = document.createElement("img");
  image.src = movie.poster;
  image.alt = movie.title;

  const info = document.createElement("div");
  info.className = "movie-card-info";

  info.innerHTML = `
    <h3>${movie.title}</h3>
    <p>${movie.year} · ${movie.genre}</p>
  `;

  card.append(image, info);
  card.onclick = () => openModal(movie);

  return card;
}


//display the rows of movies
function showRow(title, movieList) {
  const section = document.createElement("section");
  section.className = "movie-row";

  const heading = document.createElement("h2");
  heading.className = "row-title";
  heading.textContent = title;

  const slider = document.createElement("div");
  slider.className = "movie-slider";

  movieList.forEach(movie => {
    slider.appendChild(createCard(movie));
  });

  section.append(heading, slider);
  movieRows.appendChild(section);
}


//filter and display movies
function renderMovies() {
  movieRows.innerHTML = "";

  const search = searchInput.value.toLowerCase();
  const genre = genreFilter.value;

  const filtered = movies.filter(movie =>
    movie.title.toLowerCase().includes(search) &&
    (genre === "all" || movie.genre === genre)
  );

  //my list will go at the top of the movies
  const saved = filtered.filter(movie =>
    myList.includes(movie.title)
  );

  if (saved.length > 0) {
    showRow("My List", saved);
  }

  //genre rows
  const genres = [...new Set(movies.map(movie => movie.genre))];

  genres.forEach(genreName => {
    const genreMovies = filtered.filter(movie =>
      movie.genre === genreName
    );

    if (genreMovies.length > 0) {
      showRow(genreName, genreMovies);
    }
  });

  //movie not found
  emptyMessage.hidden = movieRows.children.length > 0;
}


//open modal
function openModal(movie) {
  selectedMovie = movie;

  document.getElementById("modalPoster").src = movie.poster;
  document.getElementById("modalTitle").textContent = movie.title;
  document.getElementById("modalYear").textContent = movie.year;
  document.getElementById("modalGenre").textContent = movie.genre;
  document.getElementById("modalDescription").textContent = movie.description;
  document.getElementById("modalCast").textContent = movie.cast.join(", ");

  updateListButton();

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}


//close modal
function closeModal() {
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

modalClose.onclick = closeModal;

modal.onclick = event => {
  if (event.target === modal) closeModal();
};

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});


//add or remove form my list
function updateListButton() {
  const saved = myList.includes(selectedMovie.title);

  myListBtn.textContent = saved
    ? "✓ Remove from My List"
    : "+ Add to My List";
}

myListBtn.onclick = () => {
  if (myList.includes(selectedMovie.title)) {
    myList = myList.filter(title => title !== selectedMovie.title);
  } else {
    myList.push(selectedMovie.title);
  }

  localStorage.setItem("streamflixMyList", JSON.stringify(myList));

  updateListButton();
  renderMovies();
};

//genre and search filter
searchInput.addEventListener("input", renderMovies);
genreFilter.addEventListener("change", renderMovies);

loadMovies();
