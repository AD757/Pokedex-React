import React, { useState, useEffect } from "react";
import { useParams, useHistory } from "react-router-dom";
import styled from "styled-components";
import client from "../api/pokemonAPIClient";
import {
  ApiResponse,
  PokedexInterface,
  Pokemon,
  RouteParam,
} from "../api/types";
import BackIcon from "../assets/back-icon.svg";
import LoadingIcon from "../assets/loading.png";
import { PokemonCard } from "./PokemonCard";
import { Pokedex } from "./Pokedex";
import tokens from "../styles/theme";

type SearchStatus = "loading" | "found" | "matches" | "empty";

const isNumericQuery = (value: string) => /^\d+$/.test(value);

export const PokemonSearchResult: React.FC = () => {
  const { pokemonName } = useParams<RouteParam>();
  const history = useHistory();
  const [status, setStatus] = useState<SearchStatus>("loading");
  const [matches, setMatches] = useState<Pokemon[]>([]);

  const query = (pokemonName ?? "").trim();
  const isIdSearch = isNumericQuery(query);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setMatches([]);

    client
      .get<ApiResponse>(query)
      .then(() => {
        // Exact name or id match: keep showing the detailed card.
        if (active) setStatus("found");
      })
      .catch(() => {
        if (!active) return;
        // Numeric queries are ids only, so there is nothing to search by name.
        if (isIdSearch) {
          setStatus("empty");
          return;
        }
        // Fall back to a case-insensitive substring search across every name.
        client
          .get<PokedexInterface>("?limit=100000&offset=0")
          .then((response) => {
            if (!active) return;
            const term = query.toLowerCase();
            const filtered = response.data.results.filter((pokemon) =>
              pokemon.name.toLowerCase().includes(term)
            );
            setMatches(filtered);
            setStatus(filtered.length > 0 ? "matches" : "empty");
          })
          .catch(() => {
            if (active) setStatus("empty");
          });
      });

    return () => {
      active = false;
    };
  }, [query, isIdSearch]);

  return (
    <Container>
      <Header>
        <BackButton onClick={() => history.goBack()}>
          <img src={BackIcon} alt="Back button" width="48px" height="48px" />
        </BackButton>
      </Header>

      {status === "loading" && (
        <Loading>
          <img src={LoadingIcon} alt="loading icon" />
        </Loading>
      )}

      {status === "found" && <PokemonCard />}

      {status === "matches" && (
        <ResultsWrapper>
          <ResultsHeading>
            {matches.length} {matches.length === 1 ? "result" : "results"} for “
            {query}”
          </ResultsHeading>
          <ResultsContainer>
            {matches.map((pokemon) => (
              <Pokedex key={pokemon.name} url={pokemon.name} />
            ))}
          </ResultsContainer>
        </ResultsWrapper>
      )}

      {status === "empty" && (
        <Message>
          <p>
            Could not find pokemon. Please check if you typed the name or id
            correctly.
          </p>
        </Message>
      )}
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  align-items: center;
  padding: 0 6vw 6rem;
  overflow-y: auto;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  background-color: ${tokens.colors.surface};
  border: 1px solid ${tokens.colors.border};
  border-radius: ${tokens.radii.pill};
  backdrop-filter: blur(8px);
  transition: ${tokens.transitions.base};

  > img {
    width: 28px;
    height: 28px;
    transition: ${tokens.transitions.base};
  }

  &:hover {
    background-color: ${tokens.colors.primary};
    border-color: ${tokens.colors.primary};
    transform: translateX(-3px);
    box-shadow: ${tokens.shadows.glow};

    > img {
      transform: scale(1.06);
    }
  }

  &:active {
    transform: translateX(-1px) scale(0.97);
  }
`;

const Header = styled.header`
  width: 60vw;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin: 6rem auto 0;

  @media ${tokens.media.lg} {
    margin-top: 5rem;
    width: 80vw;
  }

  @media ${tokens.media.md} {
    width: 90vw;
  }
`;

const ResultsWrapper = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin-top: 2.4rem;
`;

const ResultsHeading = styled.h2`
  width: 100%;
  max-width: 880px;
  margin-bottom: 2.4rem;
  font-size: 1.8rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: ${tokens.colors.textMuted};

  @media ${tokens.media.md} {
    font-size: 1.6rem;
  }
`;

const ResultsContainer = styled.div`
  width: 100%;
  max-width: 880px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
  grid-gap: 2rem;

  @media ${tokens.media.md} {
    grid-gap: 1.6rem;
  }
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

  @keyframes spinner {
    0% {
      transform: rotate(0);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;

const Message = styled.div`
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

  > p {
    background-color: ${tokens.colors.dangerSoft};
    border: 1px solid rgba(255, 92, 92, 0.35);
    color: #fff;
    font-size: 2rem;
    font-weight: bold;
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
`;
