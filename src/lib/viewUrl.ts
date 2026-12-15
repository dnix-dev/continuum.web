import type { View } from "@/context/ViewProvider";
import type { MediaType } from "@/types/media";

/**
 * Which screen is showing, written into the address after `#`, so a reload
 * comes back to the same screen and the browser's Back button steps between
 * screens. Nothing here reaches the server.
 */
export function viewToHash(view: View): string {
  switch (view.name) {
    case "home":
      return "";
    case "library": {
      const path = view.type
        ? `#/library/${encodeURIComponent(view.type)}`
        : "#/library";
      const params = new URLSearchParams();
      if (view.group) params.set("group", view.group);
      if (view.sort) params.set("sort", view.sort);
      const text = params.toString();
      return text ? `${path}?${text}` : path;
    }
    case "categories":
    case "monthly":
    case "settings":
      return `#/${view.name}`;
    case "search": {
      const params = new URLSearchParams();
      if (view.groupId) params.set("group", view.groupId);
      if (view.newGroup) params.set("newgroup", view.newGroup);
      if (view.collectionId) params.set("collection", view.collectionId);
      if (view.query) params.set("q", view.query);
      const text = params.toString();
      return text ? `#/add?${text}` : "#/add";
    }
    case "group":
      return `#/group/${encodeURIComponent(view.id)}`;
    case "media": {
      const path = `#/title/${encodeURIComponent(view.id)}`;
      return view.from ? `${path}?from=${encodeURIComponent(view.from)}` : path;
    }
  }
}

/** The screen an address names; anything not recognised is the Dashboard. */
export function hashToView(hash: string): View {
  const [path, query = ""] = hash.replace(/^#\/?/, "").split("?");
  const slash = path.indexOf("/");
  const first = slash === -1 ? path : path.slice(0, slash);
  const rest = slash === -1 ? "" : path.slice(slash + 1);
  const decode = (text: string) => {
    try {
      return decodeURIComponent(text);
    } catch {
      return "";
    }
  };
  switch (first) {
    case "library": {
      const params = new URLSearchParams(query);
      const group = params.get("group") ?? undefined;
      const found = params.get("sort");
      const sort = found === "added" || found === "updated" ? found : undefined;
      return {
        name: "library",
        ...(rest ? { type: decode(rest) as MediaType } : {}),
        ...(group ? { group } : {}),
        ...(sort ? { sort } : {}),
      };
    }
    case "categories":
    case "monthly":
    case "settings":
      return { name: first };
    case "add": {
      const params = new URLSearchParams(query);
      return {
        name: "search",
        groupId: params.get("group") ?? undefined,
        newGroup: params.get("newgroup") ?? undefined,
        collectionId: params.get("collection") ?? undefined,
        query: params.get("q") ?? undefined,
      };
    }
    case "group":
    case "title": {
      const id = decode(rest);
      if (!id) return { name: "home" };
      if (first === "group") return { name: "group", id };
      const from = new URLSearchParams(query).get("from");
      return { name: "media", id, ...(from ? { from } : {}) };
    }
    default:
      return { name: "home" };
  }
}
