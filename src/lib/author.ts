/**
 * Site-wide author identity shown on every post.
 * Editable from the Admin Panel (stored in the database); this is the fallback
 * used before the profile loads or if none has been saved yet.
 */
export interface AuthorProfile {
  name: string;
  role: string;
  image: string;
  bio: string;
}

export const DEFAULT_AUTHOR: AuthorProfile = {
  name: "Rama Kannan",
  role: "Founder & Editor",
  image: "/assets/author.jpg",
  bio: "Rama Kannan is the founder and editor of BharatBakthi, devoted to preserving and sharing sacred Slokas, Stotrams, Bhajans and spiritual wisdom for the awakening of every Hindu heart.",
};
