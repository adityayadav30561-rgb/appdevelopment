import { Platform } from 'react-native';

/** Files in public/ (PDFs and their page previews). The web build serves them itself; the app fetches them from the web link. */
export const publicUrl = (path: string) => (Platform.OS === 'web' ? path : `https://vardi.expo.app${path}`);
