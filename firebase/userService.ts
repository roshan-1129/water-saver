import { UserProfile } from '../types';

// Mock database for user profiles
const profiles: { [uid: string]: UserProfile } = {};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Eco Warrior',
  city: 'Aqua City',
  familySize: 4,
  waterSource: 'Municipal',
  goal: 10,
};

export const createProfile = async (uid: string, name: string): Promise<UserProfile> => {
  console.log(`Creating profile for ${uid}`);
  if (!profiles[uid]) {
    profiles[uid] = { ...DEFAULT_PROFILE, name };
  }
  return profiles[uid];
};

export const getProfile = async (uid: string): Promise<UserProfile> => {
    console.log(`Getting profile for ${uid}`);
    // If profile doesn't exist (e.g., after signup), create a default one.
    if (!profiles[uid]) {
        return createProfile(uid, 'New User');
    }
    return profiles[uid];
};

export const updateProfile = async (uid: string, data: UserProfile): Promise<void> => {
  console.log(`Updating profile for ${uid}`, data);
  profiles[uid] = data;
};
