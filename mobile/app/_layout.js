import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/contexts/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="post/[id]"
          options={{ headerShown: true, title: 'Post', headerBackTitle: '' }}
        />
        <Stack.Screen
          name="profile/[username]"
          options={{ headerShown: true, title: '', headerBackTitle: '' }}
        />
        <Stack.Screen
          name="comments/[postId]"
          options={{
            headerShown: true,
            title: 'Comments',
            headerBackTitle: '',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="messages/index"
          options={{ headerShown: true, title: 'Messages', headerBackTitle: '' }}
        />
        <Stack.Screen
          name="messages/[conversationId]"
          options={{ headerShown: true, title: 'Chat', headerBackTitle: '' }}
        />
        <Stack.Screen
          name="story/view"
          options={{
            headerShown: false,
            presentation: 'fullScreenModal',
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="story/create"
          options={{
            headerShown: true,
            title: 'New Story',
            headerBackTitle: '',
            presentation: 'modal',
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
