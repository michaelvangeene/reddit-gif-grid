import type { Metadata } from "next";
import FeedPage from "@/components/FeedPage";

export const metadata: Metadata = {
  title: "Reddit Saved GIF Grid",
  description: "View GIFs and videos from your saved Reddit posts",
};

export default function SavedPage() {
  return <FeedPage source="saved" />;
}
