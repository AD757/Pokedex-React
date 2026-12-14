import React, { useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import client from "../api/pokemonAPIClient";
import styled from "styled-components";
import PokemonLogo from "../assets/pokemon-logo.png";
import { Pokedex } from "./Pokedex";
import { PokedexInterface } from "../api/types";
import LoadingIcon from "../assets/loading.png";
import tokens from "../styles/theme";

const getPageNumbers = (
  current: number,
  total: number
): Array<number | string> => {
  const siblings = 1;
  const windowSize = siblings * 2 + 5;

  if (total <= 0) return [];
  if (total <= windowSize) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftDots = left > 2;
  const showRightDots = right < total - 2;
  const pages: Array<number | string> = [];

  if (!showLeftDots && showRightDots) {
    const count = 3 + siblings * 2;
    for (let i = 1; i <= count; i++) pages.push(i);
    pages.push("right-dots");
    pages.push(total);
  } else if (showLeftDots && !showRightDots) {
    const count = 3 + siblings * 2;
    pages.push(1);
    pages.push("left-dots");
    for (let i = total - count + 1; i <= total; i++) pages.push(i);
  } else {
    pages.push(1);
    pages.push("left-dots");
    for (let i = left; i <= right; i++) pages.push(i);
    pages.push("right-dots");
    pages.push(total);
  }

  return pages;
};

export const Home = () => {
  const [search, setSearch] = useState("");
  const history = useHistory();
  const location = useLocation();
  const [pokemonList, setPokemonList] = useState<PokedexInterface | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const limit = 20;

  const queryParams = new URLSearchParams(location.search);
  const currentPage = parseInt(queryParams.get("page") || "1", 10);
  const offset = (currentPage - 1) * limit;

  const POKEDEX_URL = `?limit=${limit}&offset=${offset}`;

  useEffect(() => {
    setIsLoading(true);
    client.get<PokedexInterface>(POKEDEX_URL).then((response) => {
      setPokemonList(response.data);
      setIsLoading(false);
    });
  }, [offset]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    history.push(`/${search.toLowerCase().trim()}`);
  };

  const handlePageChange = (newPage: number) => {
    history.push(`?page=${newPage}`);
  };

  const totalPages = Math.ceil((pokemonList?.count || 0) / limit);
  const pages: Array<number | string> = getPageNumbers(currentPage, totalPages);

  return (
    <Container>
      <Header>
        <img src={PokemonLogo} alt="Pokemon Logo" loading="lazy" />
      </Header>
      <SearchForm onSubmit={handleSubmit}>
        <h1>Search a Pokémon in Pokédex</h1>
        <div className="input">
          <input
            type="text"
            placeholder="Search by Pokémon name or ID"
            autoComplete="off"
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </div>
        <span className="hint">
          Press <kbd>Enter</kbd> to search — try “Pikachu” or “25”
        </span>
      </SearchForm>
      <Heading>
        <p>Pokémon list</p>
      </Heading>
      {isLoading ? (
        <Loading>
          <img src={LoadingIcon} alt="loading icon" />
        </Loading>
      ) : (
        <PokemonContainer>
          {pokemonList?.results.map((i) => {
            return <Pokedex key={i.name} url={i.name} />;
          })}
        </PokemonContainer>
      )}
      <ButtonContainer>
        <StyledButton
          onClick={() => handlePageChange(1)}
          disabled={currentPage === 1}
          aria-label="First page"
        >
          First
        </StyledButton>
        <StyledButton
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          Prev
        </StyledButton>

        {pages.map((page, index) =>
          typeof page === "number" ? (
            <PageButton
              key={`page-${page}`}
              type="button"
              $active={page === currentPage}
              onClick={() => handlePageChange(page)}
              aria-label={`Go to page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {page}
            </PageButton>
          ) : (
            <Ellipsis key={`ellipsis-${index}`}>···</Ellipsis>
          )
        )}

        <StyledButton
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          Next
        </StyledButton>
        <StyledButton
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages}
          aria-label="Last page"
        >
          Last
        </StyledButton>
      </ButtonContainer>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100%;
  padding: 0 6vw 6rem;

  > h1 {
    font-size: 3rem;
    color: white;
    display: flex;
    justify-content: center;

    @media ${tokens.media.md} {
      font-size: 2rem;
      width: 90vw;
    }
  }
`;

const Header = styled.header`
  margin-top: 8rem;
  display: flex;
  justify-content: center;

  > img {
    width: 30vw;
    max-width: 320px;
    filter: drop-shadow(0 18px 30px rgba(0, 0, 0, 0.55));

    @media ${tokens.media.md} {
      width: 70vw;
      max-width: 260px;
    }
  }
`;

const SearchForm = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 5rem;
  margin-bottom: 5.5rem;
  color: ${tokens.colors.text};
  text-align: center;

  > h1 {
    font-size: clamp(2.4rem, 4vw, 3.4rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.25;
    background: linear-gradient(90deg, #ffffff, #c7cedd);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;

    @media ${tokens.media.md} {
      width: 90vw;
      display: flex;
      justify-content: center;
    }
  }

  .input {
    display: flex;
    justify-content: center;
    width: min(480px, 82vw);
    margin-top: 2.6rem;

    > input {
      cursor: pointer;
      font-size: 1.6rem;
      width: 100%;
      height: 5.4rem;
      padding: 0 2.4rem;
      text-align: center;
      color: ${tokens.colors.text};
      caret-color: ${tokens.colors.primary};
      background-color: ${tokens.colors.surface};
      border: 1px solid ${tokens.colors.border};
      outline: none;
      border-radius: ${tokens.radii.pill};
      backdrop-filter: blur(8px);
      transition: ${tokens.transitions.base};

      &::placeholder {
        color: ${tokens.colors.textFaint};
      }

      &:hover {
        border-color: ${tokens.colors.borderStrong};
        background-color: ${tokens.colors.surfaceHover};
      }

      &:focus {
        text-align: left;
        border-color: ${tokens.colors.primary};
        background-color: ${tokens.colors.surfaceHover};
        box-shadow: 0 0 0 4px ${tokens.colors.primarySoft};
      }

      @media ${tokens.media.md} {
        font-size: 1.5rem;
      }
    }
  }

  .hint {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    margin-top: 1.6rem;
    font-size: 1.4rem;
    font-weight: 500;
    color: ${tokens.colors.textFaint};

    kbd {
      font-family: inherit;
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      padding: 0.3rem 0.7rem;
      color: ${tokens.colors.text};
      background-color: ${tokens.colors.surface};
      border: 1px solid ${tokens.colors.borderStrong};
      border-bottom-width: 2px;
      border-radius: 6px;
    }
  }
`;

const Heading = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 2.4rem;

  > p {
    position: relative;
    padding-left: 1.6rem;
    font-size: 1.4rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: ${tokens.colors.textMuted};

    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 4px;
      height: 1.6rem;
      border-radius: ${tokens.radii.pill};
      background: ${tokens.colors.primary};
    }
  }
`;

const PokemonContainer = styled.div`
  width: 100%;
  max-width: 880px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
  grid-gap: 2rem;

  @media ${tokens.media.md} {
    grid-gap: 1.6rem;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.6rem;
  margin-top: 4rem;
`;

const StyledButton = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  color: ${tokens.colors.textMuted};
  background-color: ${tokens.colors.surface};
  border: 1px solid ${tokens.colors.border};
  cursor: pointer;
  padding: 1rem 1.8rem;
  font-size: 1.4rem;
  font-weight: 600;
  border-radius: ${tokens.radii.md};
  backdrop-filter: blur(8px);
  transition: ${tokens.transitions.base};

  &:hover:not(:disabled) {
    background-color: ${tokens.colors.surfaceHover};
    border-color: ${tokens.colors.borderStrong};
    color: ${tokens.colors.text};
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.35;
  }
`;

const PageButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 4.2rem;
  height: 4.2rem;
  padding: 0 0.9rem;
  font-size: 1.4rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: ${tokens.colors.textMuted};
  background-color: transparent;
  border: 1px solid transparent;
  border-radius: ${tokens.radii.md};
  cursor: pointer;
  transition: ${tokens.transitions.base};

  &:hover {
    color: ${tokens.colors.text};
    background-color: ${tokens.colors.surface};
    border-color: ${tokens.colors.border};
  }

  ${({ $active }) =>
    $active &&
    `
      color: ${tokens.colors.onPrimary};
      background-color: ${tokens.colors.primary};
      border-color: ${tokens.colors.primary};
      font-weight: 700;

      &:hover {
        color: ${tokens.colors.onPrimary};
        background-color: ${tokens.colors.primary};
        border-color: ${tokens.colors.primary};
      }
    `}
`;

const Ellipsis = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 3rem;
  height: 4.2rem;
  font-size: 1.4rem;
  color: ${tokens.colors.textFaint};
  user-select: none;
`;

const Loading = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60vw;
  margin: 14rem auto 0;

  @media ${tokens.media.md} {
    margin-top: 10rem;
    width: 90vw;
  }

  > img {
    background-color: transparent;
    width: 5rem;
    filter: drop-shadow(0 0 12px ${tokens.colors.primarySoft});
    animation-name: spinner;
    animation-duration: 1s;
    animation-iteration-count: infinite;
    animation-timing-function: linear;
  }

  > p {
    background-color: ${tokens.colors.dangerSoft};
    border: 1px solid rgba(255, 92, 92, 0.35);
    color: #fff;
    font-size: 2rem;
    font-weight: bold;
    margin-top: 5rem;
    border-radius: ${tokens.radii.lg};
    padding: 3rem;
    box-shadow: ${tokens.shadows.md};

    @media ${tokens.media.lg} {
      width: 80vw;
    }

    @media ${tokens.media.md} {
      width: 90vw;
      font-size: 2rem;
    }
  }

  @keyframes spinner {
    0% {
      transform: rotate(0);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;
