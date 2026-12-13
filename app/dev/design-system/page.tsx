import { notFound } from "next/navigation";
import { DesignSystemGallery } from "@/app/components/taskly/gallery/DesignSystemGallery";

export const metadata = {
  title: "Taskly design system",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <DesignSystemGallery />;
}
