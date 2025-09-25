import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ListPage from "./ListPage";
import MixingPage from "./MixingPage";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="List">
        <Stack.Screen name="List" component={ListPage} />
        <Stack.Screen name="Mixing" component={MixingPage} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
