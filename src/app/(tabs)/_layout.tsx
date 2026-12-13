import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="ajuda" />
      <Tabs.Screen name="familia" />
      <Tabs.Screen name="kit" />
    </Tabs>
  );
}
