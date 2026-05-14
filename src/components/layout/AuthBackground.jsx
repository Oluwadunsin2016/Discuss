import React from 'react'

const AuthBackground = ({children}) => {
  return (
    <div className="h-screen chat-app-shell text-white overflow-hidden relative">
  {children}
 </div>
  )
}

export default AuthBackground
