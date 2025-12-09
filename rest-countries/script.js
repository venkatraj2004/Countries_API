// Using REST Countries API (v3)
const API_URL =
  "https://restcountries.com/v3.1/all?fields=name,cca2,cca3,capital,region,flags,population";

const countriesContainer = document.getElementById("countriesContainer");
const statusText = document.getElementById("statusText");
const searchInput = document.getElementById("searchInput");
const searchType = document.getElementById("searchType");
const clearBtn = document.getElementById("clearBtn");

let allCountries = [];

// Create a fullscreen overlay used to show a smudged/blurred flag background
const flagOverlay = document.createElement('div');
flagOverlay.id = 'flagOverlay';
document.body.appendChild(flagOverlay);

function showFlagOverlay(url){
  if(!url) return;
  // set background image and show overlay
  flagOverlay.style.backgroundImage = `url("${url}")`;
  // debug
  console.debug('showFlagOverlay:', url);
  // small delay to allow image to paint can be added if needed
  flagOverlay.classList.add('active');
}

function hideFlagOverlay(){
  flagOverlay.classList.remove('active');
}

// Fetch all countries on page load
async function loadCountries() {
  try {
    statusText.textContent = "Loading countries...";
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    // Sort by common name for nicer display
    allCountries = data.sort((a, b) =>
      a.name.common.localeCompare(b.name.common)
    );

    renderCountries(allCountries);
    statusText.textContent = `Showing ${allCountries.length} countries.`;
  } catch (error) {
    console.error(error);
    statusText.textContent = "Failed to load countries. Please try again.";
  }
}

// Render list of countries
function renderCountries(list) {
  countriesContainer.innerHTML = "";

  if (!list || list.length === 0) {
    countriesContainer.innerHTML =
      '<p style="grid-column: 1 / -1; text-align: center; color: #9ca3af;">No countries found.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();

  list.forEach((country) => {
    const card = document.createElement("article");
    card.className = "country-card";

    // Make card focusable for keyboard accessibility
    card.tabIndex = 0;

    const flagUrl = country.flags?.png || country.flags?.svg || "";
    const name = country.name?.common || "Unknown";
    const officialName = country.name?.official || "";
    const capital = country.capital?.[0] || "N/A";
    const region = country.region || "N/A";
    const cca2 = country.cca2 || "";
    const cca3 = country.cca3 || "";
    const population = country.population?.toLocaleString() || "N/A";

    card.innerHTML = `
      <div class="country-flag-wrapper">
        <img class="country-flag" src="${flagUrl}" alt="Flag of ${name}" />
      </div>
      <div class="country-body">
        <h2 class="country-name">${name}</h2>
        <div class="country-meta">
          <span><strong>Official:</strong> ${officialName}</span>
          <span><strong>Capital:</strong> ${capital}</span>
          <span><strong>Continent (Region):</strong> ${region}</span>
          <span><strong>Codes:</strong> ${cca2} ${cca3 ? `(${cca3})` : ""}</span>
          <span><strong>Population:</strong> ${population}</span>
        </div>
      </div>
    `;

    fragment.appendChild(card);

    // Attach long-hover (3s) behavior: if user hovers for >3s, show smudged flag background.
    // Use a per-card timer so leaving cancels it.
    (function(cardEl, url){
      let hoverTimer = null;
      function startTimer(){
        if(!url) return;
        console.debug('startTimer for', url);
        hoverTimer = setTimeout(()=> {
          console.debug('timer fired for', url);
          showFlagOverlay(url);
        }, 1000);
      }
      function clearTimer(){
        if(hoverTimer){
          clearTimeout(hoverTimer);
          hoverTimer = null;
        }
        // debug
        console.debug('clearTimer for', url);
        hideFlagOverlay();
      }

      cardEl.addEventListener('mouseenter', startTimer);
      cardEl.addEventListener('mouseleave', clearTimer);
      // Support keyboard: focus starts the same timer, blur cancels
      cardEl.addEventListener('focus', startTimer);
      cardEl.addEventListener('blur', clearTimer);
    })(card, flagUrl);
  });

  countriesContainer.appendChild(fragment);
}

// Filter function based on selected search type
function filterCountries() {
  const query = searchInput.value.trim().toLowerCase();
  const type = searchType.value;

  if (!query) {
    renderCountries(allCountries);
    statusText.textContent = `Showing ${allCountries.length} countries.`;
    return;
  }

  const filtered = allCountries.filter((country) => {
    switch (type) {
      case "name":
        return (
          country.name?.common?.toLowerCase().includes(query) ||
          country.name?.official?.toLowerCase().includes(query)
        );
      case "code":
        return (
          country.cca2?.toLowerCase().includes(query) ||
          country.cca3?.toLowerCase().includes(query)
        );
      case "continent":
        return country.region?.toLowerCase().includes(query);
      case "capital":
        return country.capital?.[0]
          ?.toLowerCase()
          .includes(query);
      default:
        return false;
    }
  });

  renderCountries(filtered);
  statusText.textContent = `Found ${filtered.length} countr${
    filtered.length === 1 ? "y" : "ies"
  } for "${query}".`;
}

// Event listeners
searchInput.addEventListener("input", () => {
  filterCountries();
});

searchType.addEventListener("change", () => {
  filterCountries();
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  renderCountries(allCountries);
  statusText.textContent = `Showing ${allCountries.length} countries.`;
  searchInput.focus();
});

// Kick things off
loadCountries();
