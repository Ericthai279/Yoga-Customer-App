import React, { createContext, useState } from 'react';
import { Stack } from 'expo-router';

// Create a Context for the user's email
export const UserContext = createContext();

export default function Layout() {
const [email, setEmail] = useState('');

return (
<UserContext.Provider value={{ email, setEmail }}>
<Stack initialRouteName="welcome">
<Stack.Screen name="welcome" options={{ title: 'Welcome', headerShown: false }} />
<Stack.Screen name="list-classes" options={{ title: 'List Classes' }} />
<Stack.Screen name="book-classes" options={{ title: 'Book Classes' }} />
<Stack.Screen name="view-bookings" options={{ title: 'View Bookings' }} />
</Stack>
</UserContext.Provider>
);
}