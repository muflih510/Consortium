import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { CampaignSettings } from '../types';
import { DEFAULT_CAMPAIGN_SETTINGS } from '../utils/defaults';
import { db, isFirebaseConfigured, requireDb } from './firebase';

const SETTINGS_DOC = ['settings', 'general'] as const;

export async function getCampaignSettings(): Promise<CampaignSettings> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_CAMPAIGN_SETTINGS;
  }
  try {
    const snap = await getDoc(doc(db, SETTINGS_DOC[0], SETTINGS_DOC[1]));
    if (!snap.exists()) {
      return DEFAULT_CAMPAIGN_SETTINGS;
    }
    return {
      ...DEFAULT_CAMPAIGN_SETTINGS,
      ...(snap.data() as Partial<CampaignSettings>),
    };
  } catch (err) {
    console.warn('Could not load settings from Firestore, using defaults:', err);
    return DEFAULT_CAMPAIGN_SETTINGS;
  }
}

export async function saveCampaignSettings(
  settings: Omit<CampaignSettings, 'updatedAt'>
): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, SETTINGS_DOC[0], SETTINGS_DOC[1]),
    {
      ...settings,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
