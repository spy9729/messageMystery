import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import AuthProvider from "@/context/AuthProvider";
export const metadata = {
  title: "Mystery Message",
  description: "Share your inbox and receive anonymous messages.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
