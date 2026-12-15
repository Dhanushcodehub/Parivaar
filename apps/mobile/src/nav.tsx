import { createContext, useContext } from "react";

import type { Nav } from "./types";

export const NavContext = createContext<Nav>({
  screen: { name: "home" },
  go: () => undefined,
  back: () => undefined,
  tab: () => undefined,
});

export function useNav(): Nav {
  return useContext(NavContext);
}
