/**
 * Better Living Sanitarium - Google Workspace Integration Service
 * Manages Google Sign-in and provides exports to Google Sheets & Google Docs.
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Configure Google OAuth Provider
const provider = new GoogleAuthProvider();

// Scopes required for Drive, Sheets, and Docs
const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/documents'
];

SCOPES.forEach(scope => provider.addScope(scope));

// In-memory caches for Google token & Auth status
let cachedAccessToken: string | null = null;
let isSigningIn = false;

/**
 * Initialize Google Authentication State.
 * This hooks into Firebase Auth and updates the app when connection state changes.
 */
export const initGoogleAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess(user, cachedAccessToken);
    } else {
      // If user is logged into Firebase but we don't have the in-memory token,
      // we need to ask them to sign in again to capture the fresh OAuth credential.
      cachedAccessToken = null;
      onAuthFailure();
    }
  });
};

/**
 * Sign in with Google Popup to obtain OAuth 2.0 access token.
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (isSigningIn) return null;
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Could not retrieve Google OAuth access token.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Google Workspace Authentication Error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Logout / Disconnect Google Workspace.
 */
export const googleSignOut = async (): Promise<void> => {
  await signOut(auth);
  cachedAccessToken = null;
};

/**
 * Check if the user is currently connected to Google.
 */
export const isGoogleConnected = (): boolean => {
  return cachedAccessToken !== null && auth.currentUser !== null;
};

/**
 * Get current Google Access Token.
 */
export const getGoogleAccessToken = (): string | null => {
  return cachedAccessToken;
};

/**
 * Export patient waiver or herbal recipe card to a Google Doc.
 * Creates a new document and appends the content.
 * Returns the web link of the created Google Doc.
 */
export const exportToGoogleDoc = async (title: string, content: string): Promise<string> => {
  const token = getGoogleAccessToken();
  if (!token) {
    throw new Error('Google Workspace is not connected. Please connect your account first.');
  }

  // 1. Create empty Document
  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ title })
  });

  if (!createResponse.ok) {
    const errData = await createResponse.json();
    throw new Error(errData?.error?.message || 'Failed to create Google Doc.');
  }

  const doc = await createResponse.json();
  const documentId = doc.documentId;

  // 2. Insert text content into the Document
  const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: content
          }
        }
      ]
    })
  });

  if (!updateResponse.ok) {
    const errData = await updateResponse.json();
    throw new Error(errData?.error?.message || 'Failed to populate Google Doc content.');
  }

  // Return the standard URL for this Google Doc
  return `https://docs.google.com/document/d/${documentId}/edit`;
};

/**
 * Export reports, patient directory, or transaction history to a Google Sheet.
 * Creates a new spreadsheet and writes rows of data.
 * Returns the web link of the created Google Sheet.
 */
export const exportToGoogleSheet = async (
  title: string,
  headers: string[],
  rows: any[][]
): Promise<string> => {
  const token = getGoogleAccessToken();
  if (!token) {
    throw new Error('Google Workspace is not connected. Please connect your account first.');
  }

  // 1. Create a new Spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: { title }
    })
  });

  if (!createResponse.ok) {
    const errData = await createResponse.json();
    throw new Error(errData?.error?.message || 'Failed to create Google Sheet.');
  }

  const sheet = await createResponse.json();
  const spreadsheetId = sheet.spreadsheetId;

  // 2. Update values (headers + rows)
  const values = [headers, ...rows];
  const updateResponse = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        range: 'Sheet1!A1',
        majorDimension: 'ROWS',
        values
      })
    }
  );

  if (!updateResponse.ok) {
    const errData = await updateResponse.json();
    throw new Error(errData?.error?.message || 'Failed to write data to Google Sheet.');
  }

  // Return the standard URL for this Google Sheet
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
};
