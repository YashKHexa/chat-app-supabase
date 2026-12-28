import { createContext, useContext } from 'react'

/** Ids of everyone who has the app open. */
export const OnlineContext = createContext<ReadonlySet<string>>(new Set())
export const useOnlineUsers = () => useContext(OnlineContext)
