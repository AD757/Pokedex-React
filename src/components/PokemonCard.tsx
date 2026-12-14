import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import client from "../api/pokemonAPIClient";
import styled from "styled-components";
import { ApiResponse, RouteParam, Precentage } from "../api/types";
import tokens from "../styles/theme";

const iterate = (array: any[], key: string) => {
  const newArray = array.map((item, index) => {
    if (index + 1 === array.length) {
      return item[key].name;
    }
    return item[key].name + ", ";
  });
  return newArray;
};

export const PokemonCard: React.FC = () => {
  const [pokemons, setPokemons] = useState<ApiResponse | null>();
  const { pokemonName } = useParams<RouteParam>();

  useEffect(() => {
    client.get<ApiResponse>(pokemonName).then(async (response) => {
      setPokemons(response.data);
    });
  }, []);

  return (
    <>
      {pokemons && (
        <Card>
          <CharacterContainer>
            <Image
              src={pokemons.sprites.other["official-artwork"].front_default}
              alt={pokemons.name + "image"}
            />
            <Meta>
              <p>{pokemons.name}</p>
              <span>#{String(pokemons.id).padStart(3, "0")}</span>
            </Meta>
          </CharacterContainer>

          <TexContainer>
            <Text>Weigth: {pokemons.weight} lbs</Text>
            <Text>Heigth: {pokemons.height} ft</Text>
            <Text>Base XP: {pokemons.base_experience}</Text>
            <Text>Abilities: {iterate(pokemons.abilities, "ability")}</Text>
            <Text>Types: {iterate(pokemons.types, "type")}</Text>
          </TexContainer>

          <StatsContainer>
            <h3>Stats</h3>
            <br />
            {pokemons?.stats.map((stat) => (
              <Stat percentage={stat.base_stat ?? 0} key={stat.stat.name}>
                <p>
                  {stat.stat.name} - {stat.base_stat}
                </p>
                <div className="progress">
                  <div className="bar" />
                </div>
              </Stat>
            ))}
          </StatsContainer>
        </Card>
      )}
    </>
  );
};

const Card = styled.div`
  width: 35vw;
  color: ${tokens.colors.text};
  background-color: ${tokens.colors.surfaceSolid};
  border: 1px solid ${tokens.colors.border};
  border-radius: ${tokens.radii.xl};
  padding: 2.4rem;
  box-shadow: ${tokens.shadows.lg};
  text-transform: capitalize;
  margin-top: 2.4rem;
  margin-bottom: 3rem;

  @media ${tokens.media.lg} {
    width: 50vw;
  }
  @media ${tokens.media.md} {
    width: 90vw;
    padding: 1.6rem;
  }
`;

const CharacterContainer = styled.div`
  position: relative;
  text-align: center;
  margin-bottom: 2rem;
  padding: 2rem 1rem;
  border-radius: ${tokens.radii.lg};
  background-color: ${tokens.colors.surface};
  border: 1px solid ${tokens.colors.border};
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  min-width: 0;
  margin-top: 1.2rem;
  padding: 0 0.4rem;

  > p {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 2.2rem;
    font-weight: 800;
    letter-spacing: -0.01em;
  }

  > span {
    flex: none;
    padding: 0.3rem 0.7rem;
    font-size: 1.4rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    color: ${tokens.colors.textMuted};
    background-color: ${tokens.colors.surfaceSolid};
    border: 1px solid ${tokens.colors.border};
    border-radius: ${tokens.radii.pill};
  }
`;

const Image = styled.img`
  width: 200px;
  filter: drop-shadow(0 18px 24px rgba(0, 0, 0, 0.5));

  &:hover {
    animation: bounce 1.5s ease-out infinite;
    cursor: pointer;
  }

  @keyframes bounce {
    0% {
      transform: translateY(0px);
    }
    25% {
      transform: translateY(-10px);
    }
    50% {
      transform: translateY(0px);
    }
    75% {
      transform: translateY(-10px);
    }
    100% {
      transform: translateY(0);
    }
  }
`;

const TexContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  padding: 0.8rem 0.4rem 1.6rem;
`;

const Text = styled.div`
  display: flex;
  align-items: center;
  margin: 0;
  padding: 1rem 1.4rem;
  font-size: 1.6rem;
  font-weight: 600;
  color: ${tokens.colors.text};
  background-color: ${tokens.colors.surface};
  border: 1px solid ${tokens.colors.border};
  border-radius: ${tokens.radii.md};
`;

const StatsContainer = styled.div`
  padding: 0.4rem;

  > h3 {
    font-size: 1.4rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: ${tokens.colors.textMuted};
  }
`;

const Stat = styled.div<Precentage>`
  margin-bottom: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  white-space: nowrap;
  overflow: hidden;

  p {
    color: ${tokens.colors.text};
    font-size: 1.5rem;
    font-weight: 600;
    width: 100%;
  }

  .progress {
    background: rgba(196, 196, 196, 0.3);
    width: 100%;
    height: 10px;
    border-radius: ${tokens.radii.pill};
    overflow: hidden;

    .bar {
      width: ${(props) => `${props.percentage}%`};
      height: 100%;
      border-radius: ${tokens.radii.pill};
      transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      background: ${tokens.colors.statLow};
      background: ${(props) =>
        props.percentage && props.percentage >= 40 ? tokens.colors.statMid : ""};
      background: ${(props) =>
        props.percentage && props.percentage >= 50 ? tokens.colors.statGood : ""};
      background: ${(props) =>
        props.percentage && props.percentage >= 70
          ? tokens.colors.statHigh
          : ""};
    }
  }
`;
