async function fetchPokemonByGeneration(gen, signal) {
  const res = await fetch(
    `https://pokeapi.co/api/v2/generation/${gen}`, { signal }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch generation");
  }

  return res.json();
}

async function fetchPokemonDetail(url, signal) {
  const res = await fetch(url, { signal });

  if (!res.ok) {
    throw new Error("Failed to fetch pokemon detail");
  }

  const d = await res.json();

  return {
    id: d.id,
    name: d.name,
    image: d.sprites?.front_default,
    abilities: d.abilities.map((a) => a.ability.name),
  };
}

export { fetchPokemonByGeneration, fetchPokemonDetail };