import { Platform } from 'react-native';
import type { AndroidDownloadOption } from 'react-native-blob-util';
import ReactNativeBlobUtil from 'react-native-blob-util';

import { sanitizeFileName } from '@/lib/pdf';

/**
 * Save-to-phone, option 4: write the real file into the app's cache, then hand
 * it to the OS. iOS shares the file via QuickLook ("Save to Files" + any app
 * that handles PDFs). Android used to lack this, so there we use the system
 * "save to Downloads" sheet when asked to save, else the normal share sheet.
 * No permissions and no new native capability.
 */

export function cacheFilePath(fileName: string): string {
  return `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${sanitizeFileName(fileName)}`;
}

/** Write ASCII text to the cache (preferred for generated PDFs) and return the path. */
export async function writeTextToCache(fileName: string, ascii: string): Promise<string> {
  const path = cacheFilePath(fileName);
  await ReactNativeBlobUtil.fs.writeFile(path, ascii, 'ascii');
  return path;
}

export const PDF_MIME = 'application/pdf';

/**
 * Open the OS UI for a cached file.
 *  - iOS: QuickLook. It offers "Save to Files" at the top, plus any app that
 *    handles the type. This is the closest iOS has to a file "download".
 *  - Android: the system sheet, which offers "Save to Files" on modern
 *    versions. With `saveToDownloads`, asks the Downloads app to keep it.
 */
export async function presentCachedFile(
  path: string,
  fileName: string,
  mime: string = PDF_MIME,
): Promise<void> {
  if (Platform.OS === 'ios') {
    await ReactNativeBlobUtil.ios.presentOptionsMenu(path, 'com.adobe.pdf');
    return;
  }
  await openOrShareAndroid(path, fileName, mime);
}

/** Android: "Open with" / share sheet (also lists Save to Files). */
function openOrShareAndroid(path: string, _fileName: string, mime: string): Promise<void> {
  return ReactNativeBlobUtil.android.actionViewIntent(path, mime);
}

/** Optional: register the file with the Downloads app on Android (no-op elsewhere). */
export async function saveToDownloadsAndroid(
  path: string,
  fileName: string,
  mime: string = PDF_MIME,
): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  const options: AndroidDownloadOption = {
    title: fileName,
    description: 'Saved from OnCRE',
    mime,
    path,
    notification: true,
  };
  await ReactNativeBlobUtil.android.addCompleteDownload(options);
}
