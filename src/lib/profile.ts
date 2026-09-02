import { promises as fs } from "fs";
import path from "path";

export interface Profile {
  name: string;
  title: string;
  company: string;
  avatar: string;
}

const PROFILE_PATH = path.join(process.cwd(), "data", "profile.json");

const DEFAULT_PROFILE: Profile = {
  name: "Isabela Caiado",
  title: "Talent Acquisition",
  company: "Adobe",
  avatar: "/avatar-isabela.jpg",
};

export async function getProfile(): Promise<Profile> {
  try {
    const raw = await fs.readFile(PROFILE_PATH, "utf-8");
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: Profile): Promise<Profile> {
  await fs.mkdir(path.dirname(PROFILE_PATH), { recursive: true });
  await fs.writeFile(PROFILE_PATH, JSON.stringify(profile, null, 2), "utf-8");
  return profile;
}
