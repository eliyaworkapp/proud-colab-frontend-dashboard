import type { Metadata } from "next";

import { CourseOverviewPage } from "@/components/course/course-overview-page";

export const metadata: Metadata = {
  title: "Proud Leadership Training — Course Overview",
};

export default function CoursesOverviewPage() {
  return <CourseOverviewPage />;
}
