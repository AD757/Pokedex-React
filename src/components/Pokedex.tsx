import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/pokemonAPIClient";
import styled from "styled-components";
import { PokedexInterface, PokemonCardProps } from "../api/types";
import tokens from "../styles/theme";

export const Pokedex = ({ url }: PokemonCardProps) => {
  const [pokemon, setPokemon] = useState<PokedexInterface | null>(null);

  const POKEDEX_URL = `${url}`;

  useEffect(() => {
    client.get(POKEDEX_URL).then((response) => {
      setPokemon(response.data);
    });
  }, []);

  return (
    <>
      {pokemon?.sprites.front_default && (
        <Link to={pokemon?.name ?? pokemon?.id}>
          <Card>
            <Sprite>
              <img src={pokemon?.sprites.front_default} />
            </Sprite>
            <Meta>
              <p>{pokemon?.name}</p>
              <span>#{String(pokemon?.id).padStart(3, "0")}</span>
            </Meta>
          </Card>
        </Link>
      )}
    </>
  );
};

const Card = styled.div`
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  height: 100%;
  color: ${tokens.colors.text};
  background-color: ${tokens.colors.surfaceSolid};
  border: 1px solid ${tokens.colors.border};
  border-radius: ${tokens.radii.lg};
  padding: 1.4rem;
  box-shadow: ${tokens.shadows.md};
  transition: ${tokens.transitions.base};

  &:hover {
    transform: translateY(-6px);
    border-color: ${tokens.colors.borderStrong};
    box-shadow: ${tokens.shadows.lg};
  }
`;

const Sprite = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 112px;
  border-radius: ${tokens.radii.md};
  background-color: ${tokens.colors.surface};

  > img {
    width: 92px;
    height: 92px;
    object-fit: contain;
    image-rendering: -webkit-optimize-contrast;
    filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.45));
    transition: ${tokens.transitions.slow};
  }

  @media ${tokens.media.md} {
    height: 96px;

    > img {
      width: 78px;
      height: 78px;
    }
  }
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  min-width: 0;
  padding: 0 0.2rem;

  > p {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 1.5rem;
    font-weight: 700;
    letter-spacing: 0.01em;
    text-transform: capitalize;
  }

  > span {
    flex: none;
    padding: 0.3rem 0.7rem;
    font-size: 1.2rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    color: ${tokens.colors.textMuted};
    background-color: ${tokens.colors.surface};
    border: 1px solid ${tokens.colors.border};
    border-radius: ${tokens.radii.pill};
  }

  @media ${tokens.media.md} {
    > p {
      font-size: 1.4rem;
    }

    > span {
      font-size: 1.1rem;
    }
  }
`;

