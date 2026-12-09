import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { typeLabel } from "@/lib/mediaTypes";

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
  // A category's or the Groups page has its own name, not "All Library".
  if (view.name === "library") {
    if (view.group === "any") return "Groups";
    if (view.type) return typeLabel(view.type);
  }
  if (view.name === "group") return groups[view.id];
  return TITLES[view.name];
}
