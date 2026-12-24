
import type { Metadata } from "next";
import AdminLayout from "@/components/admin/AdminLayout";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function Layout({
  children,
}: AdminLayoutProps) {
  return <AdminLayout>{children}</AdminLayout>;
}
