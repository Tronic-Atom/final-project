//import "./style.css";
import { searchPeople } from "./api.ts";

let resultsFilter: Person[] = [];

const resultListEl = document.querySelector("#people-results") as HTMLElement;
if (!resultListEl) {
  throw new Error("Couldn't find the Star Wars People Search Result Element");
}

const favoriteListEl = document.querySelector(
  "#people-favorites",
) as HTMLElement;
if (!favoriteListEl) {
  throw new Error("Couldn't find the Star Wars People Search Result Element");
}

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");

type Person = {
  name: string;
  gender: string;
  birth_year: string;
  skin_color: string;
};

let favoritePeople: Person[] = [];

// Input (Show[])
// Output void (goes to the browser)
function renderPeople(people: Person[], type: string): void {
  const html = people
    .map((Person) => {
      let birthYearHTML = "";
      if (Person.birth_year) {
        birthYearHTML = `<p>${Person.birth_year} birthyear</p>`;
      }
      let genderHTML = "";
      if (Person.gender !== "n/a") {
        genderHTML = `<span>Gender: ${Person.gender}</span>`;
      }

      return `

      <li class="person-card">
        <h2>${Person.name}</h2>
        ${type === "search" ? '<button data-id="' + Person.name + '">Add to Favorites</button>' : ""}
        <div class="details">
        <p><strong>Gender:</strong> ${genderHTML}</p>
        <p><strong>Birth Year:</strong> ${birthYearHTML}</p>
       <p><strong>Skin Color:</strong> ${Person.skin_color}</p>
       </div>
      </li>
    `;
    })
    .join("");
  if (type === "favorites") {
    if (favoriteListEl) {
      favoriteListEl.innerHTML = html;
    }
  } else {
    if (resultListEl) {
      resultListEl.innerHTML = html;
    }
  }

  // loop through the shows
  // turn each Show into HTML
  // innerHTML that to the web page
}

async function handleSearch(event: SubmitEvent) {
  event.preventDefault();

  if (searchInput instanceof HTMLInputElement) {
    const query = searchInput.value;
    const results = await searchPeople(query);

    if (results instanceof Error) {
      alert("Couldn't fetch people, try again later");
      return;
    }
    resultsFilter = results.filter((p) =>
      p.name.toLowerCase().includes(searchInput.value.toLowerCase()),
    );
    renderPeople(resultsFilter, "search");
    console.log("fired");
  }
}

async function main() {
  if (!searchForm) {
    throw new Error("Couldn't find people search form");
  }
  if (searchForm instanceof HTMLFormElement) {
    searchForm.addEventListener("submit", handleSearch);
    console.log("fired");
  }
  load();

  renderPeople(favoritePeople, "favorites");

  // Listen for click on the add to favorites buttons, but we listen to the container
  resultListEl?.addEventListener("click", handleAddToFavorites);
}

async function handleAddToFavorites(event: MouseEvent) {
  // We prevent default so the button doesn't submit
  event.preventDefault();
  const target = event.target;
  // If there's no target, just return and do nothing
  if (!target) {
    return;
  }
  // If the target isn't a button, we can ignore the click
  // and just return
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }
  // Get the show ID from the button's data attribute
  const PersonId = target.dataset.id;
  // If there's no showId throw an error (This probably won't happen, but
  // TypeScript makes us check it.)
  if (!PersonId) {
    throw new Error("No Show Id was found!");
  }
  // Find the show in the search Results
  const favoritePerson = resultsFilter.find(
    (Person) => Person.name.toString() === PersonId,
  );
  // If it can't find it, throw an error.. this also
  // probably won't happen
  if (!favoritePerson) {
    throw new Error("The show wasn't found in the results!");
  }
  // Add the show to the favoriteShow list
  favoritePeople.push(favoritePerson);
  // Save the favorites to localStorage
  save();
  load();

  renderPeople(favoritePeople, "favorites");
}

// This saves the favoriteShows state variable to localStorage
function save() {
  const jsonString = JSON.stringify(favoritePeople);
  localStorage.setItem("favorites", jsonString);
}

// This loads the favoriteShows from localStorage
function load() {
  const data = localStorage.getItem("favorites");
  if (!data) {
    return;
  }
  favoritePeople = JSON.parse(data) as Person[];
}

main();
