<?php
/* Amritha Arts and Development — lists the photos in a shared Google Drive folder.
   The website's gallery calls this as gallery-folder.php?id=FOLDER-ID and gets
   { "files": [{ "id": "...", "name": "..." }] } or { "error": "..." }.

   It reads Google's public folder page, so it needs no API key: the folder only has to be
   shared as "Anyone with the link — Viewer". See README.md → "Whole folders". */

declare(strict_types=1);

/** Seconds before a folder is read from Google again (30 = changes show within half a minute). */
const FRESH_SECONDS = 30;

/** If Google can't be reached, the last saved list is used for up to this long (7 days). */
const BACKUP_SECONDS = 604800;

/** Saved lists live here, one small file per folder. Safe to delete at any time. */
const CACHE_DIR = __DIR__ . '/gallery-cache';
const MAX_CACHE_FILES = 200;

const NOT_SHARED = 'Folder not found. Check the link and that the folder is shared as “Anyone with the link — Viewer”.';

/** Google clearly said no (wrong link or not shared), so old photos must not be shown. */
class FolderUnavailable extends RuntimeException
{
}

function respond(int $status, array $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    // Only public information is returned, so the GitHub Pages copy of the site may use it too
    header('Access-Control-Allow-Origin: *');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/** Google's public page for a folder, as HTML. */
function fetchFolderPage(string $folderId): string
{
    $curl = curl_init('https://drive.google.com/embeddedfolderview?id=' . rawurlencode($folderId));
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 12,
        CURLOPT_ENCODING => '',
        CURLOPT_HTTPHEADER => ['Accept-Language: en'],
    ]);
    $html = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);

    if ($html === false || $status === 0) {
        throw new RuntimeException('Google Drive could not be reached.');
    }
    // A redirect leads to Google's sign-in page: the folder is not public
    if (in_array($status, [301, 302, 303, 307, 401, 403, 404], true)) {
        throw new FolderUnavailable(NOT_SHARED);
    }
    if ($status !== 200) {
        throw new RuntimeException('Google Drive answered with error ' . $status . '.');
    }
    return $html;
}

/** The photos on a folder page, sorted by file name (2 before 10). */
function parsePhotos(string $html): array
{
    if (strpos($html, 'class="flip-entries"') === false) {
        throw new RuntimeException('Google Drive’s folder page has changed and can’t be read.');
    }
    $photos = [];
    $entries = array_slice(explode('<div class="flip-entry" id="entry-', $html), 1);
    foreach ($entries as $entry) {
        // The small icon's address holds the file type, e.g. …/type/image/jpeg
        $isPhoto = preg_match('~/type/image/~', $entry) === 1;
        if (
            $isPhoto
            && preg_match('~^([-\w]{20,})"~', $entry, $id)
            && preg_match('~class="flip-entry-title">([^<]*)<~', $entry, $title)
        ) {
            $photos[] = ['id' => $id[1], 'name' => html_entity_decode($title[1], ENT_QUOTES | ENT_HTML5, 'UTF-8')];
        }
    }
    usort($photos, static fn (array $a, array $b): int => strnatcasecmp($a['name'], $b['name']));
    return $photos;
}

/** The saved list for a folder: { savedAt, files }, or null. */
function readCache(string $file): ?array
{
    $data = is_file($file) ? json_decode((string) @file_get_contents($file), true) : null;
    return isset($data['savedAt'], $data['files']) ? $data : null;
}

function writeCache(string $file, array $photos): void
{
    if (!is_dir(CACHE_DIR) && !@mkdir(CACHE_DIR, 0755, true) && !is_dir(CACHE_DIR)) {
        return; // Still works without saving, just slower
    }
    // Keep the folder small even if someone calls this with many different folder links
    $saved = glob(CACHE_DIR . '/*.json') ?: [];
    if (count($saved) >= MAX_CACHE_FILES && !is_file($file)) {
        usort($saved, static fn (string $a, string $b): int => (int) @filemtime($a) <=> (int) @filemtime($b));
        @unlink($saved[0]);
    }
    @file_put_contents($file, json_encode(['savedAt' => time(), 'files' => $photos], JSON_INVALID_UTF8_SUBSTITUTE), LOCK_EX);
}

$folderId = $_GET['id'] ?? '';
if (!is_string($folderId) || preg_match('/\A[-\w]{10,100}\z/', $folderId) !== 1) {
    respond(400, ['error' => 'Not a Google Drive folder link.']);
}

// Hashed because IDs differ by capital letters, which some computers ignore in file names
$cacheFile = CACHE_DIR . '/' . sha1($folderId) . '.json';
$cached = readCache($cacheFile);

if ($cached !== null && time() - (int) @filemtime($cacheFile) < FRESH_SECONDS) {
    respond(200, ['files' => $cached['files']]);
}

try {
    $photos = parsePhotos(fetchFolderPage($folderId));
    writeCache($cacheFile, $photos);
    respond(200, ['files' => $photos]);
} catch (FolderUnavailable $error) {
    @unlink($cacheFile);
    respond(404, ['error' => $error->getMessage()]);
} catch (RuntimeException $error) {
    if ($cached !== null && time() - $cached['savedAt'] < BACKUP_SECONDS) {
        @touch($cacheFile); // Wait a little before asking Google again
        respond(200, ['files' => $cached['files']]);
    }
    respond(502, ['error' => $error->getMessage()]);
}
