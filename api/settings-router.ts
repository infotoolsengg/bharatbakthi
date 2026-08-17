import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getAuthorProfile, setAuthorProfile } from "./queries/settings";

const authorInput = z.object({
  name: z.string().min(1).max(120),
  role: z.string().max(120).default(""),
  // Accepts a site path (/assets/…), an https URL, or an uploaded data URL (≤ ~400KB)
  image: z.string().max(550_000).default(""),
  bio: z.string().max(1500).default(""),
});

export const settingsRouter = createRouter({
  /** Public: the site-wide author profile shown on every post. */
  author: publicQuery.query(() => getAuthorProfile()),

  /** Admin: update the author profile. */
  updateAuthor: adminQuery.input(authorInput).mutation(async ({ input }) => {
    await setAuthorProfile(input);
    return getAuthorProfile();
  }),
});
