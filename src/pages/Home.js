import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Card from "../components/Card";
import { fetchPokemonByGeneration, fetchPokemonDetail } from "../services/Api";
import "../styles/Home.css";
import "../App.css";

const Home = () => {
    const [items, setItems] = useState([]);
    const [offset, setOffset] = useState(0);

    const [total, setTotal] = useState(0);
    const [loadingGen, setLoadingGen] = useState(false);
    const [loadingBatch, setLoadingBatch] = useState(false);
    const [error, setError] = useState("");
    const [skipped, setSkipped] = useState(0);
    const [species, setSpecies] = useState([]);

    const [searchParams, setSearchParams] = useSearchParams();
    const genFromUrl = Number(searchParams.get("gen")) || 1;

    const limit = 64;
    const [gen, setGen] = useState(genFromUrl);

    useEffect(() => {
        const controller = new AbortController();

        const loadGeneration = async () => {
            try {
                setLoadingGen(true);
                setError("");

                setItems([]);
                setOffset(0);
                setTotal(0);
                setSkipped(0);
                setSpecies([]);

                const generationData = await fetchPokemonByGeneration(gen, controller.signal);

                const speciesSorted = [...generationData.pokemon_species].sort((a, b) =>
                    a.name.localeCompare(b.name)
                );

                setSpecies(speciesSorted);
                setTotal(speciesSorted.length);
            } catch (e) {
                if (e.name !== "AbortError") setError("Failed to load data");
            } finally {
                setLoadingGen(false);
            }
        };

        loadGeneration();

        return () => controller.abort();
    }, [gen]);

    useEffect(() => {
        if (species.length === 0) return;

        const controller = new AbortController();

        const loadBatch = async () => {
            try {
                setLoadingBatch(true);
                setError("");

                const batch = species.slice(offset, offset + limit);

                const results = await Promise.allSettled(
                    batch.map((p) =>
                        fetchPokemonDetail(
                            `https://pokeapi.co/api/v2/pokemon/${p.name}`,
                            controller.signal
                        )
                    )
                );

                const details = results
                    .filter((r) => r.status === "fulfilled")
                    .map((r) => r.value);

                const failedCount = results.filter((r) => r.status === "rejected").length;
                if (failedCount > 0) {
                    setSkipped((prev) => prev + failedCount);
                }

                setItems((prev) => {
                    const seen = new Set(prev.map((x) => x.id));
                    const merged = [...prev];
                    for (const d of details) {
                        if (!seen.has(d.id)) merged.push(d);
                    }
                    return merged;
                });
            } catch (e) {
                if (e.name !== "AbortError") {
                    setError("Failed to load pokemon details");
                }
            } finally {
                setLoadingBatch(false);
            }
        };

        loadBatch();

        return () => controller.abort();
    }, [species, offset]);

    const canLoadMore = offset + limit < total;
    
    return(
        <div className="page">
            <h1>Pokemon List (Gen {gen})</h1>
            <div className="genselect">
                <label>
                    Generation:{" "}
                    <select
                        value={gen}
                        onChange={(e) => {
                            const newGen = Number(e.target.value);
                            setGen(newGen);
                            setSearchParams({ gen: String(newGen) });
                        }}
                    >
                        <option value={1}>Gen 1</option>
                        <option value={2}>Gen 2</option>
                        <option value={3}>Gen 3</option>
                        <option value={4}>Gen 4</option>
                        <option value={5}>Gen 5</option>
                        <option value={6}>Gen 6</option>
                        <option value={7}>Gen 7</option>
                        <option value={8}>Gen 8</option>
                        <option value={9}>Gen 9</option>
                    </select>
                </label>
            </div>

            {error && <p>{error}</p>}
            {loadingGen && <p>Loading generation...</p>}
            {loadingBatch && <p>Loading pokemon...</p>}
            {skipped > 0 && (
                <p style={{ color: "orange", marginBottom: 15 }}>
                    Some Pokémon could not be loaded ({skipped} skipped).
                </p>
            )}

            <div className="grid-16">
                {items.map((p) => (
                    <Card key={p.id} pokemon={p} gen={gen} />
                ))}
            </div>

            {canLoadMore && (
                <button
                    disabled={loadingGen || loadingBatch}
                    onClick={() => setOffset((prev) => prev + limit)}
                >
                    {loadingBatch ? "Loading..." : "Load More"}
                </button>
            )}

            {!loadingGen && !loadingBatch && total > 0 && !canLoadMore && (
                <p style={{ marginTop: 12 }}>
                    Finished loading this generation. Loaded {items.length} / {total}
                    {skipped > 0 ? ` (skipped ${skipped}).` : "."}
                </p>
            )}
        </div>
    );
};

export default Home;