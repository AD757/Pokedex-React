import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "../App";
import client from "../api/pokemonAPIClient";

jest.mock("../api/pokemonAPIClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockedGet = client.get as jest.Mock;

const listResponse = {
  count: 40,
  results: [
    { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
    { name: "ivysaur", url: "https://pokeapi.co/api/v2/pokemon/2/" },
    { name: "charmander", url: "https://pokeapi.co/api/v2/pokemon/4/" },
  ],
};

const pokemonFixture = {
  id: 1,
  name: "bulbasaur",
  weight: 69,
  height: 7,
  base_experience: 64,
  abilities: [{ ability: { name: "overgrow" } }, { ability: { name: "chlorophyll" } }],
  types: [{ type: { name: "grass" } }, { type: { name: "poison" } }],
  stats: [
    { base_stat: 45, effort: 0, stat: { name: "hp" } },
    { base_stat: 49, effort: 0, stat: { name: "attack" } },
  ],
  sprites: {
    front_default: "sprite.png",
    other: { "official-artwork": { front_default: "art.png" } },
  },
};

const isNumeric = (value: string) => /^\d+$/.test(value);

// Simulates PokeAPI: the full list is returned for paginated/search requests,
// exact names and numeric ids resolve, everything else is a 404.
const mockClientByUrl = () => {
  mockedGet.mockImplementation((url: string) => {
    if (typeof url === "string" && url.includes("limit=")) {
      return Promise.resolve({ data: listResponse });
    }
    const index = listResponse.results.findIndex((r) => r.name === url);
    if (index >= 0) {
      return Promise.resolve({
        data: { ...pokemonFixture, id: index + 1, name: url },
      });
    }
    if (isNumeric(url)) {
      return Promise.resolve({ data: { ...pokemonFixture, name: url } });
    }
    return Promise.reject(new Error("Request failed with status code 404"));
  });
};

beforeEach(() => {
  window.history.pushState({}, "", "/");
  mockedGet.mockReset();
  mockClientByUrl();
  window.scrollTo = jest.fn();
  Object.defineProperty(window, "scrollY", {
    value: 0,
    writable: true,
    configurable: true,
  });
});

describe("Home page", () => {
  test("renders the logo, search heading and list heading", () => {
    render(<App />);

    expect(screen.getByAltText("Pokemon Logo")).toBeInTheDocument();
    expect(
      screen.getByText(/Search a Pokémon in Pokédex/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Pokémon list/i)).toBeInTheDocument();
  });

  test("shows guidance under the search field", () => {
    render(<App />);

    expect(
      screen.getByPlaceholderText(/Search by Pokémon name or ID/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/to search/i)).toBeInTheDocument();
    expect(screen.getByText("Enter")).toBeInTheDocument();
  });

  test("renders the pokemon list returned by the API", async () => {
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText(/bulbasaur/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/ivysaur/i)).toBeInTheDocument();
    expect(screen.getByText("#001")).toBeInTheDocument();
    expect(screen.getByText("#002")).toBeInTheDocument();
    expect(mockedGet).toHaveBeenCalledWith("?limit=20&offset=0");
  });

  test("clicking a pokemon navigates to its detail page", async () => {
    render(<App />);

    const card = await screen.findByText(/bulbasaur/i);
    fireEvent.click(card);

    await waitFor(() =>
      expect(screen.getByText(/Weigth: 69 lbs/i)).toBeInTheDocument()
    );
  });
});

describe("Search", () => {
  test("a partial, case-insensitive query lists every matching pokemon", async () => {
    render(<App />);

    const input = screen.getByPlaceholderText(/Search by Pokémon name or ID/i);
    fireEvent.change(input, { target: { value: "SAUR" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);

    await waitFor(() =>
      expect(mockedGet).toHaveBeenCalledWith("?limit=100000&offset=0")
    );
    expect(await screen.findByText(/bulbasaur/i)).toBeInTheDocument();
    expect(screen.getByText(/ivysaur/i)).toBeInTheDocument();
    // "charmander" does not contain the substring, so it must be excluded.
    expect(screen.queryByText(/charmander/i)).not.toBeInTheDocument();
  });

  test("substring matching is case-insensitive on direct navigation", async () => {
    window.history.pushState({}, "", "/BULB");
    render(<App />);

    expect(await screen.findByText(/bulbasaur/i)).toBeInTheDocument();
    expect(screen.queryByText(/ivysaur/i)).not.toBeInTheDocument();
  });

  test("an exact name still opens the detail card", async () => {
    window.history.pushState({}, "", "/bulbasaur");
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText(/Weigth: 69 lbs/i)).toBeInTheDocument()
    );
  });

  test("a query that matches no name shows the empty state", async () => {
    window.history.pushState({}, "", "/zzzzz");
    render(<App />);

    expect(
      await screen.findByText(/Could not find pokemon/i)
    ).toBeInTheDocument();
  });

  test("a numeric query still resolves to the pokemon id", async () => {
    window.history.pushState({}, "", "/25");
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText(/Base XP: 64/i)).toBeInTheDocument()
    );
  });
});

describe("Pagination", () => {
  test("first/prev are disabled on page 1 and next requests the next page", async () => {
    render(<App />);

    await waitFor(() =>
      expect(mockedGet).toHaveBeenCalledWith("?limit=20&offset=0")
    );
    expect(screen.getByText("First")).toBeDisabled();
    expect(screen.getByText("Prev")).toBeDisabled();
    expect(screen.getByText("1")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Next"));

    await waitFor(() =>
      expect(mockedGet).toHaveBeenCalledWith("?limit=20&offset=20")
    );
    await waitFor(() => expect(screen.getByText("2")).toBeInTheDocument());
  });

  test("last requests the final page", async () => {
    render(<App />);

    await waitFor(() =>
      expect(mockedGet).toHaveBeenCalledWith("?limit=20&offset=0")
    );

    fireEvent.click(screen.getByText("Last"));

    await waitFor(() =>
      expect(mockedGet).toHaveBeenCalledWith("?limit=20&offset=20")
    );
  });
});

describe("Scroll to top button", () => {
  test("is hidden while at the top of the page", () => {
    render(<App />);

    expect(
      screen.queryByRole("button", { name: /scroll back to top/i })
    ).not.toBeInTheDocument();
  });

  test("appears after scrolling past the threshold and scrolls back smoothly", () => {
    render(<App />);

    Object.defineProperty(window, "scrollY", {
      value: 800,
      writable: true,
      configurable: true,
    });
    fireEvent.scroll(window);

    const button = screen.getByRole("button", {
      name: /scroll back to top/i,
    });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  test("hides again once scrolled back to the top", () => {
    render(<App />);

    Object.defineProperty(window, "scrollY", {
      value: 800,
      writable: true,
      configurable: true,
    });
    fireEvent.scroll(window);
    expect(
      screen.getByRole("button", { name: /scroll back to top/i })
    ).toBeInTheDocument();

    window.scrollY = 0;
    fireEvent.scroll(window);
    expect(
      screen.queryByRole("button", { name: /scroll back to top/i })
    ).not.toBeInTheDocument();
  });
});

describe("Pokemon detail page", () => {
  test("renders all pokemon data fields and stats", async () => {
    window.history.pushState({}, "", "/25");
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText(/Weigth: 69 lbs/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/Heigth: 7 ft/i)).toBeInTheDocument();
    expect(screen.getByText(/Base XP: 64/i)).toBeInTheDocument();
    expect(screen.getByText(/Abilities:/i)).toBeInTheDocument();
    expect(screen.getByText(/Types:/i)).toBeInTheDocument();
    expect(screen.getByText("Stats")).toBeInTheDocument();
    expect(screen.getByText(/hp - 45/i)).toBeInTheDocument();
    expect(screen.getByText(/attack - 49/i)).toBeInTheDocument();
  });

  test("shows the not-found message when no pokemon matches", async () => {
    mockedGet.mockRejectedValue(new Error("404"));
    window.history.pushState({}, "", "/missingno");
    render(<App />);

    expect(
      await screen.findByText(/Could not find pokemon/i)
    ).toBeInTheDocument();
  });

  test("back button is rendered on the detail page", async () => {
    window.history.pushState({}, "", "/25");
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText(/Weigth: 69 lbs/i)).toBeInTheDocument()
    );
    expect(screen.getByAltText("Back button")).toBeInTheDocument();
  });
});
