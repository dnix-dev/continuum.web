"use client";

import { createContext, useContext } from "react";

/** Whether the phone and tablet menu is open over the page. */
const MenuOpenContext = createContext(false);

export const MenuOpenProvider = MenuOpenContext.Provider;

export const useMenuOpen = () => useContext(MenuOpenContext);
