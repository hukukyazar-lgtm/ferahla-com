import { createContext, useContext } from 'react'

export const FavoritesContext = createContext({
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
  clearFavorites: () => {},
})

export const useFavorites = () => useContext(FavoritesContext)
