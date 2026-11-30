const API_BASE_URL = "https://rickandmortyapi.com/api";
// No es necesario un endpoint de detalle extra con Promise.all porque /character ya devuelve name, status, species, origin.name e image en la lista.
const apiCache = new Map();

let currentPage = 1;
let totalPages = 1;

function setStatus(type, message) {
  const statusEl = document.getElementById("status-message");
  statusEl.className = `notification ${type} is-light`;
  statusEl.textContent = message;
}

function updatePaginationUI(info) {
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const pageIndicator = document.getElementById("page-indicator");

  totalPages = info?.pages || 1;
  prevBtn.disabled = !info?.prev || currentPage <= 1;
  nextBtn.disabled = !info?.next || currentPage >= totalPages;
  pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
}

async function fetchWithCache(url) {
  if (apiCache.has(url)) {
    console.log("Desde caché (Map):", url);
    return apiCache.get(url);
  }

  const response = await fetch(url);
  if (!response.ok) {
    // Rick and Morty API devuelve 404 cuando un filtro/búsqueda no tiene coincidencias
    if (response.status === 404) {
      return { info: { count: 0, pages: 0, prev: null, next: null }, results: [] };
    }
    throw new Error(`Error HTTP: ${response.status}`);
  }

  const data = await response.json();
  apiCache.set(url, data);
  return data;
}

function createCharacterCard(character) {
  const card = document.createElement("div");
  card.className = "card";

  const statusTagClass =
    character.status === "Alive"
      ? "is-success"
      : character.status === "Dead"
      ? "is-danger"
      : "is-dark";

  card.innerHTML = `
    <div class="card-image">
      <figure class="image is-square">
        <img src="${character.image}" alt="${character.name}" loading="lazy" />
      </figure>
    </div>
    <div class="card-content">
      <p class="title is-5 mb-3">${character.name}</p>
      <div class="content is-size-7">
        <p class="mb-1">
          <strong>Estado:</strong>
          <span class="tag ${statusTagClass} is-dark">${character.status}</span>
        </p>
        <p class="mb-2"><strong>Especie:</strong> ${character.species}</p>
        <p class="mb-1"><strong>Origen:</strong> ${character.origin.name}</p>
        <p class="mb-0"><strong>Ubicacion:</strong> ${character.location.name}</p>
      </div>
    </div>
  `;

  return card;
}

function renderCharacters(characters) {
  const gridEl = document.getElementById("characters-grid");
  gridEl.innerHTML = "";

  if (!characters || characters.length === 0) {
    setStatus("is-warning", "No se encontraron resultados con ese criterio.");
    return;
  }

  // Ejemplo de .map() creando un arreglo de tarjetas Bulma
  const cards = characters.map((character) => createCharacterCard(character));
  cards.forEach((card) => gridEl.appendChild(card));
}

async function loadCharacters(page = 1, name = "") {
  currentPage = page;

  const params = new URLSearchParams({ page: currentPage });
  if (name.trim() !== "") {
    params.set("name", name.trim());
  }

  const url = `${API_BASE_URL}/character?${params.toString()}`;

  setStatus("is-info", "Cargando personajes...");

  try {
    const data = await fetchWithCache(url);
    renderCharacters(data.results);
    updatePaginationUI(data.info);

    if (data.results.length > 0) {
      setStatus(
        "is-success",
        `Mostrando ${data.results.length} personajes (Pagina ${currentPage} de ${totalPages}).`
      );
    }
  } catch (error) {
    console.error("Error:", error);
    document.getElementById("characters-grid").innerHTML = "";
    updatePaginationUI({ pages: 1, prev: null, next: null });
    setStatus("is-danger", `Error al cargar los datos: ${error.message}`);
  }
}

document.getElementById("prev-btn").addEventListener("click", () => {
  if (currentPage > 1) {
    loadCharacters(currentPage - 1);
  }
});

document.getElementById("next-btn").addEventListener("click", () => {
  if (currentPage < totalPages) {
    loadCharacters(currentPage + 1);
  }
});

loadCharacters(1);