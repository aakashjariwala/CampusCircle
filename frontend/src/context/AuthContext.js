import { createContext, useReducer } from 'react'

export const AuthContext = createContext()

export const authReducer = (state, action) => {
    switch (action.type) {
        case 'LOGIN':
            return { user: action.payload }
        case 'LOGOUT':
            return { user: null }
        default:
            return state
    }
}

export const AuthContextProvider = ({ children }) => {
    // Read the saved login before the first render, so a reload or a direct link to a page
    // doesn't redirect to the home page while the user is still loading.
    const [state, dispatch] = useReducer(authReducer, null, () => {
        try {
            return { user: JSON.parse(localStorage.getItem('user')) }
        } catch {
            return { user: null }
        }
    })

    return (
        <AuthContext.Provider value={{...state, dispatch}}>
            { children }
        </AuthContext.Provider>
    )
}