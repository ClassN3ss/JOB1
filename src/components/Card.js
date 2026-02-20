import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Card.css";

const Card = ({pokemon, gen}) => {
    const navigate = useNavigate();

    return(
        <div className="card" onClick={() => navigate(`/pokemon_detail/${pokemon.name}?gen=${gen}`)}>
            <div className="cardName">{pokemon.name}</div>

            {pokemon.image && (
                <img
                className="sprite"
                src={pokemon.image}
                alt={pokemon.name}
                />
            )}

            <div className="abilitiesTitle">Abilities</div>
            <div className="abilitiesList">
                {(pokemon.abilities ?? []).slice(0, 2).map((ab) => (
                <div key={ab} className="abilityItem">
                    {ab}
                </div>
                ))}
            </div>
        </div>
    );
};

export default Card;
