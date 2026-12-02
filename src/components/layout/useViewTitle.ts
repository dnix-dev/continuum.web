import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";

const TITLES = {
  home: "Dashboard",
  library: "All Library",
  categories: "Categories",
  monthly: "Monthly",
  search: "Add",
  settings: "Settings",
};

/** The current view's name, for the top bar and the browser tab. */
export function useViewTitle() {
  const { library, groups } = useLibrary();
  const { view } = useView();

  if (view.name === "media")
    return library.find((item) => item.id === view.id)?.title;
  if (view.name === "group") return groups[view.id];
  return TITLES[view.name];
}
