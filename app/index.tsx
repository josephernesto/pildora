import { Redirect } from "expo-router";
import { runMigrations } from "../src/database/migrations";
import { queries } from "../src/database/queries";

export default function Index() {
  runMigrations();
  const settings = queries.getSettings();
  return <Redirect href={settings?.first_launch_completed ? "/tabs/calendar" : "/onboarding/setup"} />;
}
