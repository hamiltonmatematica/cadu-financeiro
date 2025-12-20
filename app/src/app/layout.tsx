'use client';

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Rotas públicas que não precisam de autenticação
const publicRoutes = ['/login', '/registro', '/recuperar-senha'];

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      const isPublicRoute = publicRoutes.includes(pathname);

      if (!user && !isPublicRoute) {
        router.push('/login');
      } else if (user && isPublicRoute) {
        router.push('/');
      }
    }
  }, [user, loading, pathname, router]);

  // Mostra loading enquanto verifica autenticação
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const isPublicRoute = publicRoutes.includes(pathname);

  // Rotas públicas não mostram sidebar
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // Rotas protegidas mostram layout com sidebar
  if (!user) {
    return null; // Vai redirecionar para login
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 bg-slate-50 transition-all duration-300" style={{ marginLeft: 'var(--sidebar-width, 256px)' }}>
        {children}
      </main>
    </div>
  );
}

import { SidebarProvider } from "@/contexts/SidebarContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} antialiased`}>
        <AuthProvider>
          <SidebarProvider>
            <AuthGuard>
              {children}
            </AuthGuard>
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
