"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useAuthContext } from "@/contexts/AuthContext";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BookOpen,
  Library,
  Users,
  FileText,
  BookMarked,
  ClipboardList,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAdmin } = useAuthStore();
  const { isInitialized } = useAuthContext();

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      router.push("/login");
      return;
    }
    // Check if user is active (admins are always allowed)
    if (!user.isActive && user.role !== 'ADMIN') {
      router.push("/account-pending");
      return;
    }
  }, [user, isInitialized, router]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const menuItems = [
    {
      title: "Browse Books",
      description: "Search and browse all available books",
      href: "/books",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "My Loans",
      description: "View your active loans and history",
      href: "/my-loans",
      icon: BookMarked,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
  ];

  const adminItems = [
    {
      title: "User Management",
      description: "Manage users and activations",
      href: "/admin/users",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "Book Management",
      description: "Add, edit, and manage books",
      href: "/admin/books",
      icon: Library,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100 dark:bg-indigo-900/20",
    },
    {
      title: "Loan Management",
      description: "Manage all loans and returns",
      href: "/admin/loans",
      icon: ClipboardList,
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      title: "Categories",
      description: "Manage book categories",
      href: "/admin/categories",
      icon: FileText,
      color: "text-pink-600",
      bgColor: "bg-pink-100 dark:bg-pink-900/20",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.username}!
          </h2>
          <p className="text-muted-foreground mt-2">
            Manage your library activities from the dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Card className="hover:shadow-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer border-2 hover:border-primary/50">
                  <CardHeader>
                    <div
                      className={`w-12 h-12 rounded-lg ${item.bgColor} flex items-center justify-center mb-2`}
                    >
                      <Icon className={`h-6 w-6 ${item.color}`} />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}

          {isAdmin() &&
            adminItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <Card className="hover:shadow-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer border-2 hover:border-primary/50">
                    <CardHeader>
                      <div
                        className={`w-12 h-12 rounded-lg ${item.bgColor} flex items-center justify-center mb-2`}
                      >
                        <Icon className={`h-6 w-6 ${item.color}`} />
                      </div>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
        </div>
      </div>
    </div>
  );
}
