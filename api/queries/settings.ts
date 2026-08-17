import { getDb } from "./connection";
import { siteSettings } from "../../db/schema";
import { eq } from "drizzle-orm";

export interface AuthorProfile {
  name: string;
  role: string;
  image: string;
  bio: string;
}

/** Default author — used until the admin customizes it in the panel. */
export const DEFAULT_AUTHOR: AuthorProfile = {
  name: "Rama Kannan",
  role: "Founder & Editor",
  image: "/assets/author.jpg",
  bio: "Rama Kannan is the founder and editor of BharatBakthi, devoted to preserving and sharing sacred Slokas, Stotrams, Bhajans and spiritual wisdom for the awakening of every Hindu heart.",
};

const AUTHOR_KEY = "author_profile";

export async function getAuthorProfile(): Promise<AuthorProfile> {
  const rows = await getDb()
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, AUTHOR_KEY))
    .limit(1);
  const raw = rows.at(0)?.value;
  if (!raw) return DEFAULT_AUTHOR;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthorProfile>;
    return {
      name: parsed.name?.trim() || DEFAULT_AUTHOR.name,
      role: parsed.role ?? DEFAULT_AUTHOR.role,
      image: parsed.image || DEFAULT_AUTHOR.image,
      bio: parsed.bio ?? DEFAULT_AUTHOR.bio,
    };
  } catch {
    return DEFAULT_AUTHOR;
  }
}

export async function setAuthorProfile(profile: AuthorProfile): Promise<void> {
  await getDb()
    .insert(siteSettings)
    .values({ key: AUTHOR_KEY, value: JSON.stringify(profile) })
    .onDuplicateKeyUpdate({ set: { value: JSON.stringify(profile) } });
}
