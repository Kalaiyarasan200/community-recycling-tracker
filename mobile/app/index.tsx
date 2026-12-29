import { Redirect } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { LoadingView } from "../src/components/StateFeedback";

export default function Index() {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingView message="Loading..." />;
  }

  if (token) {
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/(auth)/login" />;
}
