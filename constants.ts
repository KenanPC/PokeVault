export const SPREADSHEET_ID = '11xtGt0PapTedmZZpYvrwHjOSeY1NiDKzr11382-0yEc';
export const CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv`;

// New: URL for the "Content" tab (gid=1666413016)
export const CONTENT_GID = '1666413016';
export const CONTENT_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${CONTENT_GID}`;

export const RAW_CSV_DATA = `Card #,Set #,Set Name,Card Name,Holo,Quality,Quantity,1st Ed.,Cost
28,111,Neo Genesis,Bayleef,FALSE,Good,1,TRUE,15.00
32,111,Neo Genesis,Croconaw,FALSE,Good,1,FALSE,8.50
34,111,Neo Genesis,Flaaffy,FALSE,Good,1,FALSE,5.00
35,111,Neo Genesis,Furret,FALSE,Good,1,FALSE,12.00`; // Fallback matching sheet structure

export const SELLER_EMAIL = "kenan.courtney@gmail.com";

/**
 * To make this work:
 * 1. Create a Google Form with "Name" and "Email" questions.
 * 2. Get the pre-filled link to find the entry IDs (e.g., entry.123456).
 * 3. Replace the URL and IDs below.
 */
export const GOOGLE_FORM_ACTION_URL = "https://docs.google.com/forms/u/0/d/e/1FAIpQLSdSKJ5fiB1qquZAjxiSmsf1Yg0JhCrnobhLo6LJYNHUYve16A/formResponse";
export const FORM_ENTRY_NAME = "entry.1027361670"; // Replace with your actual ID
export const FORM_ENTRY_EMAIL = "entry.1607503395"; // Replace with your actual ID