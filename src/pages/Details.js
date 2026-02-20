import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "../styles/Details.css";
import { fetchPokemonDetail } from "../services/Api";

const Details = () => {
    const { name } = useParams();
    const [pokemon, setPokemon] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const gen = searchParams.get("gen") || "1";

    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchPokemonDetail(
                    `https://pokeapi.co/api/v2/pokemon/${name}`,
                    controller.signal
                );
                setPokemon({
                    name: data.name,
                    image: data.image,
                    abilities: data.abilities,
                });
            } catch (err) {
                if (err.name !== "AbortError"){
                    setError("Failed to load pokemon details");
                }
            } finally {
                setLoading(false);
            }
        }
        load();
        return () => controller.abort();
    }, [name]);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;
    if (!pokemon) return <p>Not found</p>;

    return (
        <div className="detailPage">
            <div className="detailCard">
                <button onClick={() => navigate(`/?gen=${gen}`)} className="backButton">
                    Back
                </button>
                <h1 className="detailName">{pokemon.name}</h1>

                {pokemon.image && (
                    <img className="detailImage" src={pokemon.image} alt={pokemon.name} />
                )}

                <h2 className="detailSectionTitle">Abilities</h2>
                <ul className="detailAbilities">
                    {pokemon.abilities.map((ab) => (
                        <li className="detailAbilityItem" key={ab}>
                            {ab}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default Details;