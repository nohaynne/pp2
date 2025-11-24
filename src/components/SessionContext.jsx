import { createContext, useEffect, useState } from "react";
import { supabase } from "../utils/supabase";

export const SessionContext = createContext();

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState(null);
  const [sessionError, setSessionError] = useState(null);

  
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => authListener.subscription.unsubscribe();
  }, []);

  
  async function handleSignUp(email, password, username) {
    setSessionLoading(true);
    setSessionError(null);
    setSessionMessage(null);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, admin: false },
        emailRedirectTo: `${window.location.origin}/signin`,
      },
    });

    if (error) setSessionError(error.message);
    else setSessionMessage("Registration successful! Check your email.");

    setSessionLoading(false);
  }

  
  async function handleSignIn(email, password) {
    setSessionLoading(true);
    setSessionError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setSessionError(error.message);
    } else {
      setSession(data.session);
      setSessionMessage("Sign in successful!");
    }

    setSessionLoading(false);
  }

  
  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    window.location.href = "/";
  }

  return (
    <SessionContext.Provider
      value={{
        session,
        sessionLoading,
        sessionError,
        sessionMessage,
        handleSignIn,
        handleSignUp,
        handleSignOut,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}
