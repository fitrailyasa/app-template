import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { ErrorBoundary } from "./ErrorBoundary";
import { createScreen } from "./src/main";

const screen = createScreen();

export default function App() {
  return (
    <ErrorBoundary>
      <View style={[styles.page, { backgroundColor: screen.backgroundColor }]}>
        <StatusBar style="dark" />
      </View>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
