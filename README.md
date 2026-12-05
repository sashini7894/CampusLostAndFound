
    CampusLostAndFound

Mobile Application Development — Practical Tutorial 09 (Cloud Databases in React Native) at the University of Kelaniya
This app demonstrates moving from local device storage (AsyncStorage / SQLite) to a remote NoSQL cloud database using the Firebase Modular JavaScript Web SDK so updates sync live across devices via Expo Go.
A cross-platform React Native (Expo) mobile application for posting and tracking lost and found items on campus, backed by Firebase Cloud Firestore with real-time synchronization.

Key Features

- Real-Time Cloud Sync: Live updates from the 'lost_items' Firestore collection ordered by 'createdAt' (descending) without manual refreshes.
- Full CRUD Operations ('services/itemService.ts'):
- Create: Add new 'Lost' or 'Found' notices with 'title', 'location', 'contact', 'status', and a server timestamp ('addDoc', 'serverTimestamp').
- Read: Real-time feed subscription.
- Update: Edit item details ('updateItem') or quickly toggle status between 'Lost' and 'Found'.
- Delete: Permanently remove notices after confirmation ('deleteItem').
- Dashboard & Filtering ('app/index.tsx'): Fixed top summary counts for Lost and Found items, filter chips ('All', 'Lost', 'Found'), and a slide-up modal for creating and editing notices.

 Tech Stack

- Framework & Navigation: React Native, Expo, Expo Router
- Backend / Database: Firebase Cloud Firestore ('firebase' JS Web SDK)
- UI & Icons: React Native core components, '@expo/vector-icons' ('Ionicons')

Project Structure

text
CampusLostAndFound/
├── app/
│   ├── _layout.tsx          # Root navigation layout (Expo Router)
│   └── index.tsx            # Main UI screen (summary stats, filters, feed, modal)
├── config/
│   └── firebaseConfig.ts    # Firebase initialization and Firestore (`db`) export
├── services/
│   └── itemService.ts       # Firestore CRUD and real-time listener functions
├── Output_Screens/          # App and Firestore output screenshots
├── package.json
└── app.json
