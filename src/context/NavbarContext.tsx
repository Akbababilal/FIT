import React, { createContext, useContext, useRef, useCallback } from 'react';
import { Animated } from 'react-native';

interface NavbarContextType {
  translateY: Animated.Value;
  scrollHandler: (event: any) => void;
}

const NavbarContext = createContext<NavbarContextType | null>(null);

export function NavbarProvider({ children }: { children: React.ReactNode }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const hidden = useRef(false);

  const scrollHandler = useCallback((_event: any) => {}, []);

  return (
    <NavbarContext.Provider value={{ translateY, scrollHandler }}>
      {children}
    </NavbarContext.Provider>
  );
}

export function useNavbar() {
  const ctx = useContext(NavbarContext);
  if (!ctx) throw new Error('useNavbar must be inside NavbarProvider');
  return ctx;
}
