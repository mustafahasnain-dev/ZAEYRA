/**
 * Account placeholder. No authentication backend is wired yet.
 * TODO(auth): replace with WordPress JWT / Woo customer login behind route handlers
 * (httpOnly session cookie), keeping this `Session` shape for the UI.
 */
export interface Session { name: string; email: string }
export const SESSION_KEY = "zaeyra:session:placeholder";
