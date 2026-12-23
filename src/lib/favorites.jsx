import { useEffect, useState } from 'react'
import { FavoritesContext } from './favoritesContext'

const KEY = 'ferahla_favorites_v1'

function loadInitial() {
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(loadInitial)

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(favorites))
    } catch {
      // Gizli sekme veya depolama kısıtı varsa sessizce geç
    }
  }, [favorites])

  const isFavorite = (slug) => favorites.includes(slug)
  const toggleFavorite = (slug) =>
    setFavorites((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
  const clearFavorites = () => setFavorites([])

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, clearFavorites }}>
      {children}
    </FavoritesContext.Provider>
  )
}
