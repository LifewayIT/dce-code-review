import {
  type FC,
  type PropsWithChildren,
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";

interface AuthContextValue {
  isAuthenticated: boolean;
  userId: string | undefined;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // default to true for demo
  const [userId, setUserId] = useState<string | undefined>("user-123");

  const signIn = useCallback(async (_email: string, _password: string) => {
    // In production: call auth service, store tokens, etc.
    setIsAuthenticated(true);
    setUserId("user-123");
  }, []);

  const signOut = useCallback(() => {
    setIsAuthenticated(false);
    setUserId(undefined);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, userId, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
