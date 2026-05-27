import { useEffect } from "react";

const DEFAULT_TITLE = "GlassDash Admin-Panel";

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} - GlassDash` : DEFAULT_TITLE;

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}