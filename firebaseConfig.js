import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Polyfills for Firebase compatibility in React Native
import 'react-native-url-polyfill/auto'; // Polyfill for URL API
import 'whatwg-fetch'; // Polyfill for fetch API

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCH6yzcilxIc-h_P6zKmzBFHf4lkF5R-Ag",
  authDomain: "yogaapp-bc4ef.firebaseapp.com",
  databaseURL: "https://myyogaadmin-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "yogaapp-bc4ef",
  storageBucket: "yogaapp-bc4ef.firebasestorage.app",
  messagingSenderId: "96388413348",
  appId: "1:96388413348:android:e964fc5f2c1180c6f1f331",
};

// Initialize Firebase
let app;
let database;

try {
  app = initializeApp(firebaseConfig);
  console.log('Firebase app initialized successfully:', app.name);
  database = getDatabase(app);
  console.log('Firebase database initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase:', error);
  throw error;
}

export { database };