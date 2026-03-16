import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetCurrentUser, type UserProfile } from "@workspace/api-client-react";

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (userId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(localStorage.getItem("eduverse_user_id"));

  const { data: user, isLoading, refetch } = useGetCurrentUser({
    query: {
      enabled: !!userId,
      retry: false,
    }
  });

  const login = (newUserId: string) => {
    localStorage.setItem("eduverse_user_id", newUserId);
    setUserId(newUserId);
    setTimeout(() => refetch(), 50); // small delay to let fetch override pick up local storage
  };

  const logout = () => {
    localStorage.removeItem("eduverse_user_id");
    setUserId(null);
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
