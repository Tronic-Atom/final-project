const baseURL = "https://swapi.info/api/people";

type SearchResult = {
  name: string;
  gender: string;
  birth_year: string;
  skin_color: string;
};

// Input - The string the user typed
// Output - an array of people

export async function searchPeople(
  query: string,
): Promise<SearchResult[] | Error> {
  try {
    const response = await fetch(baseURL);
    if (!response.ok) {
      throw new Error(
        `Couldn't fetch from SWAPI: ${response.status} ${response.statusText}`,
      );
    }
    const results = (await response.json()) as SearchResult[];

    const filteredPeople = results.filter((person) => person.name);
    return filteredPeople;
  } catch (e) {
    if (e instanceof Error) {
      return e;
    } else {
      return new Error(`Unknown Error Occured: ${e}`);
    }
  }
}
