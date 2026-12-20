// movies.js - Optimized version for movies.html
let currentPage = 1;
const itemsPerPage = 32;
let allMovies = [];
let selectedGenres = new Set();
let selectedYear = "";

function getSafeWebp(url) {
  return url.toLowerCase().endsWith(".webp")
    ? url
    : url.replace(/\.(jpg|jpeg|png)$/i, ".webp");
}

function renderMovies(movies) {
  const container = document.getElementById("movie-list");
  container.innerHTML = "";

  const start = (currentPage - 1) * itemsPerPage;
  const paginated = movies.slice(start, start + itemsPerPage);

  paginated.forEach((movie) => {
    const fallback = movie.img;
    const webp = getSafeWebp(fallback);
    const encodedTitle = encodeURIComponent(movie.title);
    const isTrending = movie.trending === true;
    const ratingText = movie.rating
      ? `<i class="fas fa-star text-warning"></i> ${movie.rating} / 10`
      : "⭐ Unrated";
    const fire = isTrending ? "🔥 " : "";

    const card = document.createElement("div");
    card.className = "col-6 col-md-4 col-lg-3";

    card.innerHTML = `
      <div class="card h-100 shadow-sm movie-card">
        <a href="preview.html?title=${encodedTitle}">
          <div class="image-wrapper position-relative" style="height: 300px;">
            <div class="spinner-border text-secondary spinner-sm position-absolute top-50 start-50 translate-middle" role="status"></div>
            <img class="card-img-top" alt="${
              movie.title
            }" loading="lazy" style="display:none;">
          </div>
        </a>
        <div class="card-body d-flex flex-column justify-content-between">
          <div>
            <h5 class="card-title">${fire}${movie.title}</h5>
            <p class="card-text small text-muted">${movie.genre} | ${
      movie.year || ""
    }</p>
            <p class="card-text text-warning small">${ratingText}</p>
          </div>
          <div class="d-flex flex-wrap gap-2 mt-2">
            <a href="preview.html?title=${encodedTitle}" class="btn btn-sm btn-primary rounded-pill">Preview</a>
            <button class="btn btn-sm btn-outline-dark rounded-pill" onclick="addToWatchlist('${encodedTitle.replace(/'/g, "&#39;")}', 'movie')">⭐ Watchlist</button>
            <button class="btn btn-sm btn-outline-secondary rounded-pill" onclick="shareItem('${
              encodedTitle.replace(/'/g, "&#39;")
            }', 'preview.html?title=${encodedTitle.replace(/'/g, "&#39;")}')">🔗 Share</button>
          </div>
        </div>
      </div>
    `;

    const img = card.querySelector("img");
    const loader = card.querySelector(".spinner-border");
    const temp = new Image();

    temp.onload = () => {
      img.src = temp.src;
      img.style.display = "block";
      loader.remove();
    };

    temp.onerror = () => {
      if (temp.src !== fallback) {
        temp.src = fallback;
      } else {
        img.remove();
        loader.remove();
      }
    };

    temp.src = webp;

    container.appendChild(card);
  });
}

// Update the renderPagination function to match the style but with btn-primary
function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const pagination = document.getElementById("pagination");
  pagination.innerHTML = "";

  // Previous button
  pagination.innerHTML += `
    <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
      <a class="page-link bg-dark text-white border-secondary rounded-pill mx-1" href="#" onclick="goToPage(${
        currentPage - 1
      })" aria-label="Previous">
        <span aria-hidden="true">&laquo;</span>
      </a>
    </li>
  `;

  // Page numbers
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  if (startPage > 1) {
    pagination.innerHTML += `
      <li class="page-item">
        <a class="page-link bg-dark text-white border-secondary rounded-pill mx-1" href="#" onclick="goToPage(1)">1</a>
      </li>
      ${
        startPage > 2
          ? '<li class="page-item disabled"><span class="page-link bg-dark border-secondary">...</span></li>'
          : ""
      }
    `;
  }

  for (let i = startPage; i <= endPage; i++) {
    pagination.innerHTML += `
      <li class="page-item ${i === currentPage ? "active" : ""}">
        <a class="${
          i === currentPage ? "btn btn-primary" : "page-link bg-dark"
        } text-white border-secondary rounded-pill mx-1" href="#" onclick="goToPage(${i})">${i}</a>
      </li>
    `;
  }

  if (endPage < totalPages) {
    pagination.innerHTML += `
      ${
        endPage < totalPages - 1
          ? '<li class="page-item disabled"><span class="page-link bg-dark border-secondary">...</span></li>'
          : ""
      }
      <li class="page-item">
        <a class="page-link bg-dark text-white border-secondary rounded-pill mx-1" href="#" onclick="goToPage(${totalPages})">${totalPages}</a>
      </li>
    `;
  }

  // Next button
  pagination.innerHTML += `
    <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
      <a class="page-link bg-dark text-white border-secondary rounded-pill mx-1" href="#" onclick="goToPage(${
        currentPage + 1
      })" aria-label="Next">
        <span aria-hidden="true">&raquo;</span>
      </a>
    </li>
  `;
}

function goToPage(page) {
  if (page < 1 || page > Math.ceil(filteredMovies().length / itemsPerPage))
    return;
  currentPage = page;
  filterAndRender();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function filteredMovies() {
  return allMovies.filter((item) => {
    const itemGenre = item.genre?.trim().toLowerCase() || "";
    const genreMatch =
      selectedGenres.size === 0 || selectedGenres.has(itemGenre);
    const yearMatch = !selectedYear || item.year === selectedYear;
    return genreMatch && yearMatch;
  });
}

function renderGenreAndYearFilters() {
  const genres = new Set();
  const years = new Set();

  allMovies.forEach((item) => {
    if (item.genre) {
      item.genre.split(",").forEach((g) => genres.add(g.trim().toLowerCase()));
    }
    if (item.year) years.add(item.year);
  });

  const genreBox = document.getElementById("genreCheckboxes");
  genreBox.innerHTML = "";
  [...genres].sort().forEach((genre) => {
    const btn = document.createElement("button");
    btn.className = `btn btn-sm me-2 mb-2 rounded-pill ${
      selectedGenres.has(genre) ? "btn-primary" : "btn-outline-light"
    }`;
    btn.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
    btn.onclick = () => toggleGenre(genre, btn);
    btn.setAttribute("data-genre", genre);
    genreBox.appendChild(btn);
  });

  const yearSelect = document.getElementById("yearFilter");
  yearSelect.innerHTML = `<option value="">All Years</option>`;
  [...years]
    .sort((a, b) => b - a)
    .forEach((year) => {
      yearSelect.innerHTML += `<option value="${year}" ${
        selectedYear === year ? "selected" : ""
      }>${year}</option>`;
    });
}

function toggleGenre(genre, btn) {
  if (selectedGenres.has(genre)) {
    selectedGenres.delete(genre);
    btn.classList.replace("btn-primary", "btn-outline-light");
  } else {
    selectedGenres.add(genre);
    btn.classList.replace("btn-outline-light", "btn-primary");
  }
  currentPage = 1;
  filterAndRender();
}

function filterAndRender() {
  selectedYear = document.getElementById("yearFilter")?.value;
  const filtered = filteredMovies();
  renderMovies(filtered);
  renderPagination(filtered.length);

  // Update the counter format (same as series.html and anime.html)
  document.getElementById("movieCount").innerHTML = `
    <span class="badge btn-primary rounded-pill">${
      filtered.length
    } movies • Page ${currentPage} of ${Math.ceil(
    filtered.length / itemsPerPage
  )}</span>
  `;
}

function clearFilters() {
  selectedGenres.clear();
  selectedYear = "";
  currentPage = 1;
  document.getElementById("yearFilter").value = "";
  document.querySelectorAll("#genreCheckboxes button").forEach((btn) => {
    btn.classList.replace("btn-primary", "btn-outline-light");
  });
  filterAndRender();
}

function addToWatchlist(title, type) {
  const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
  const exists = watchlist.find(
    (item) => item.title === decodeURIComponent(title)
  );
  if (exists) {
    alert("Already in your watchlist!");
    return;
  }
  watchlist.push({ title: decodeURIComponent(title), type });
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  alert(`⭐ "${decodeURIComponent(title)}" added to your Watchlist!`);
}

function shareItem(title, url) {
  title = decodeURIComponent(title);
  const fullUrl = `${window.location.origin}/${url}`;
  if (navigator.share) {
    navigator.share({ title, url: fullUrl });
  } else {
    navigator.clipboard.writeText(fullUrl).then(() => alert("🔗 Link copied!"));
  }
}

function liveSearchMovies() {
  const keyword = document
    .getElementById("searchInput")
    .value.trim()
    .toLowerCase();
  const resultBox = document.getElementById("liveSearchResults");
  resultBox.innerHTML = "";

  if (!keyword) return (resultBox.style.display = "none");

  const results = allMovies.filter((movie) =>
    movie.title?.toLowerCase().includes(keyword)
  );

  if (results.length === 0) {
    resultBox.innerHTML = `<div class="text-white px-3 py-2">No matches found 😢</div>`;
  } else {
    results.slice(0, 8).forEach((movie) => {
      const fallback = movie.img;
      const webp = getSafeWebp(fallback);

      resultBox.innerHTML += `
        <a href="preview.html?title=${encodeURIComponent(
          movie.title
        )}" class="list-group-item list-group-item-action bg-dark text-white">
          <div class="d-flex align-items-center">
            <img src="${webp}" alt="${
        movie.title
      }" style="width: 40px; height: 50px; object-fit: cover; margin-right: 10px;" loading="lazy"
              onerror="this.onerror=null;this.src='${fallback}'">
            <div><strong>${movie.title}</strong><br><small class="text-light">${
        movie.genre || ""
      }</small></div>
          </div>
        </a>
      `;
    });
  }

  resultBox.style.display = "block";
}

function initMoviesPage() {
  document
    .getElementById("searchInput")
    .addEventListener("input", liveSearchMovies);
  document.addEventListener("click", (e) => {
    if (!document.getElementById("searchInput").contains(e.target)) {
      document.getElementById("liveSearchResults").style.display = "none";
    }
  });

  fetch("assets/movies.json")
    .then((res) => res.json())
    .then((data) => {
      allMovies = data;
      renderGenreAndYearFilters();
      filterAndRender();
    })
    .catch((err) => console.error("Error loading movies.json:", err));
}


// Initialize when DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMoviesPage);
} else {
  initMoviesPage();
}

document.addEventListener("DOMContentLoaded", initMoviesPage);