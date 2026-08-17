import { trpc } from "@/providers/trpc";
import { DEFAULT_AUTHOR, type AuthorProfile } from "@/lib/author";

/**
 * The site-wide author profile (editable in Admin Panel → Author Profile).
 * Falls back to DEFAULT_AUTHOR until the query resolves.
 */
export function useAuthor(): AuthorProfile {
  const { data } = trpc.settings.author.useQuery(undefined, {
    staleTime: 10 * 60_000,
  });
  return data ?? DEFAULT_AUTHOR;
}
