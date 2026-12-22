import { createContext, useContext } from 'react'

export const RouterContext = createContext({ path: '/', search: '', hash: '', navigate: () => {} })

export const useRouter = () => useContext(RouterContext)
