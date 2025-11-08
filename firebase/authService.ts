import { User } from '../types';
import { createProfile } from './userService';

// Mock database for users
const users: { [email: string]: { uid: string; pass: string } } = {
  'test@example.com': { uid: '12345', pass: 'password' }
};
let currentUser: User | null = null;
let listener: ((user: User | null) => void) | null = null;

const notifyListener = () => {
  if (listener) {
    // Simulate async behavior to mimic a real API call
    setTimeout(() => listener!(currentUser), 0);
  }
};

export const onAuthStateChanged = (callback: (user: User | null) => void): (() => void) => {
  listener = callback;
  // Immediately notify with current state when a listener subscribes
  notifyListener();
  
  // Return an unsubscribe function
  return () => {
    listener = null;
  };
};

export const signIn = (email: string, pass: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const userRecord = users[email];
      if (userRecord && userRecord.pass === pass) {
        currentUser = { uid: userRecord.uid, email: email };
        notifyListener();
        resolve(currentUser);
      } else {
        reject(new Error('Invalid credentials. Please try again.'));
      }
    }, 1000); // Simulate network delay
  });
};

export const signUp = (email: string, pass: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (users[email]) {
        reject(new Error('An account with this email already exists.'));
        return;
      }
      const uid = `mock-uid-${Date.now()}`;
      users[email] = { uid, pass };
      currentUser = { uid, email };
      
      // Create a default profile for the new user
      createProfile(uid, email.split('@')[0]);

      notifyListener();
      resolve(currentUser);
    }, 1000); // Simulate network delay
  });
};

export const signOut = (): void => {
    currentUser = null;
    notifyListener();
};

export const deleteAccount = (uid: string): void => {
    const emailToDelete = Object.keys(users).find(email => users[email].uid === uid);
    if (emailToDelete) {
        delete users[emailToDelete];
    }
    // Ensure the current user is signed out
    if (currentUser?.uid === uid) {
        currentUser = null;
    }
    notifyListener();
};
