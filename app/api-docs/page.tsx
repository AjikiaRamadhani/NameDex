import { notFound } from "next/navigation";
import ApiDocsClient from "@/components/ApiDocsClient";

export default function ApiDocsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <ApiDocsClient />;
}
