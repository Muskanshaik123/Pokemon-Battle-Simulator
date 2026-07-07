import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const API_BASE = 'https://pokeapi.co/api/v2'
const MAX_POKEMON_ID = 151

const capitalize = (value) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : ''

const getRandomId = () => Math.floor(Math.random() * MAX_POKEMON_ID) + 1

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)]

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5)

const getMoveWithPower = async (moves) => {
  if (!moves || !moves.length) {
    return { name: 'Tackle', power: 40 }
  }

  const candidates = shuffle(moves).slice(0, 10)
  const results = await Promise.all(
    candidates.map(async (entry) => {
      try {
        const { data } = await axios.get(`${API_BASE}/move/${entry.move.name}`)
        return { name: entry.move.name, power: data.power }
      } catch {
        return null
      }
    }),
  )

  const validMoves = results.filter(
    (move) => move && typeof move.power === 'number' && move.power > 0,
  )

  if (validMoves.length) {
    return pickRandom(validMoves)
  }

  return { name: candidates[0].move.name, power: 40 }
}

const fetchPokemon = async (id) => {
  const { data } = await axios.get(`${API_BASE}/pokemon/${id}`)
  const selectedMove = await getMoveWithPower(data.moves)

  return {
    id: data.id,
    name: capitalize(data.name),
    type: capitalize(data.types?.[0]?.type?.name || 'Unknown'),
    spriteFront: data.sprites?.front_default,
    spriteBack: data.sprites?.back_default,
    moveName: capitalize(selectedMove.name.replace('-', ' ')),
    movePower: selectedMove.power,
  }
}

const App = () => {
  const [pokemonA, setPokemonA] = useState(null)
  const [pokemonB, setPokemonB] = useState(null)
  const [battleLog, setBattleLog] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isReady = pokemonA && pokemonB

  const loadMatch = async () => {
    setLoading(true)
    setError('')
    setBattleLog('')

    try {
      const [first, second] = await Promise.all([
        fetchPokemon(getRandomId()),
        fetchPokemon(getRandomId()),
      ])

      if (first.id === second.id) {
        const alternative = await fetchPokemon(
          getRandomId() === first.id ? getRandomId() : getRandomId(),
        )
        setPokemonA(first)
        setPokemonB(alternative)
      } else {
        setPokemonA(first)
        setPokemonB(second)
      }
    } catch (fetchError) {
      console.error(fetchError)
      setError('Failed to load Pokémon. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const setup = async () => {
      await loadMatch()
    }

    setup()
  }, [])

  const runBattle = () => {
    if (!isReady) {
      return
    }

    const powerA = pokemonA.movePower
    const powerB = pokemonB.movePower

    if (powerA === powerB) {
      setBattleLog(
        `Draw! ${pokemonA.name} uses ${pokemonA.moveName} and ${pokemonB.name} uses ${pokemonB.moveName}. Both attacks have ${powerA} power.`,
      )
      return
    }

    const winner = powerA > powerB ? pokemonA : pokemonB
    const loser = powerA > powerB ? pokemonB : pokemonA

    setBattleLog(
      `${winner.name} lands a decisive blow with ${winner.moveName}, knocking out ${loser.name}!`,
    )
  }

  const renderPokemonCard = (pokemon, alignment) => (
    <div className={`pokemon-card pokemon-card--${alignment}`}>
      <div className="pokemon-card__image">
        {pokemon.spriteFront ? (
          <img
            src={alignment === 'left' ? pokemon.spriteFront : pokemon.spriteBack || pokemon.spriteFront}
            alt={pokemon.name}
          />
        ) : (
          <div className="pokemon-card__missing">No image available</div>
        )}
      </div>
      <div className="pokemon-card__body">
        <h2>{pokemon.name}</h2>
        <p className="pokemon-card__subtitle">Type: {pokemon.type}</p>
        <div className="pokemon-card__attack">
          <span>{pokemon.moveName}</span>
          <strong>{pokemon.movePower}</strong>
        </div>
      </div>
    </div>
  )

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Pokémon Battle Simulator</p>
          <h1>Pick two random Pokémon and battle them</h1>
          <p className="subtitle">
            Each Pokémon gets a randomly chosen attack. Start the battle to determine the winner by the
            strongest move.
          </p>
        </div>
        <button className="button button--primary" onClick={loadMatch} disabled={loading}>
          {loading ? 'Selecting Pokémon…' : 'New Match'}
        </button>
      </section>

      {error && <div className="message message--error">{error}</div>}

      {isReady ? (
        <section className="battle-view">
          <div className="battle-view__stage">
            {renderPokemonCard(pokemonA, 'left')}
            <div className="battle-view__vs">VS</div>
            {renderPokemonCard(pokemonB, 'right')}
          </div>

          <div className="battle-controls">
            <button className="button button--battle" onClick={runBattle}>
              Start Battle
            </button>
            <div className="battle-log">
              <h2>Battle Log</h2>
              <p>{battleLog || 'Press Start Battle to see the outcome.'}</p>
            </div>
          </div>
        </section>
      ) : (
        <div className="message">{loading ? 'Loading match…' : 'Ready to start a match.'}</div>
      )}
    </main>
  )
}

export default App
