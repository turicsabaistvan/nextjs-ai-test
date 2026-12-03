import HomeContent from "@/components/pages/HomeContent";
import { countItems, getDatabase } from "@/lib/db";

interface DatabaseStatus {
  state: "connected" | "unavailable";
  itemCount: number | null;
}

function readDatabaseStatus(): DatabaseStatus {
  try {
    return {
      state: "connected",
      itemCount: countItems(getDatabase()),
    };
  } catch {
    return {
      state: "unavailable",
      itemCount: null,
    };
  }
}

export default function HomePage() {
  const database = readDatabaseStatus();

  return (
    <HomeContent
      databaseState={database.state}
      itemCount={database.itemCount}
    />
  );
}
