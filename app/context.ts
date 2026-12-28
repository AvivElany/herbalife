import { createContext } from 'react-router'
import type { SessionUser } from '../shared/roles.ts'

export const userContext = createContext<SessionUser | null>(null)
