'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { loanAPI } from '@/lib/api';
import { Loan } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useAuthContext } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function MyLoansPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isInitialized } = useAuthContext();

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      router.push('/login');
      return;
    }
    // Check if user is active (admins are always allowed)
    if (!user.isActive && user.role !== 'ADMIN') {
      router.push('/account-pending');
      return;
    }
  }, [user, isInitialized, router]);
  const { data: loans, isLoading } = useQuery<Loan[]>({
    queryKey: ['myLoans'],
    queryFn: () => loanAPI.getMyLoans().then(res => res.data),
  });

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">My Loans</h1>
          <p className="text-muted-foreground">View your active book loans and history</p>
        </div>

        {loans && loans.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No active loans</p>
              <p className="text-muted-foreground">You haven't borrowed any books yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {loans?.map((loan) => (
              <Card key={loan.id} className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-2xl mb-2">{loan.book.title}</CardTitle>
                      <CardDescription className="text-base">by {loan.book.author}</CardDescription>
                    </div>
                    <Badge
                      variant={
                        loan.status === 'OVERDUE'
                          ? 'destructive'
                          : loan.status === 'ACTIVE'
                          ? 'default'
                          : 'secondary'
                      }
                      className="ml-4"
                    >
                      {loan.status === 'OVERDUE' && <AlertCircle className="h-3 w-3 mr-1" />}
                      {loan.status === 'RETURNED' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {loan.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">Borrowed</p>
                        <p className="font-medium">
                          {format(new Date(loan.borrowDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">Due Date</p>
                        <p className="font-medium">
                          {format(new Date(loan.dueDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-muted-foreground">Copy</p>
                        <p className="font-medium">{loan.copyNumber}</p>
                      </div>
                    </div>
                  </div>
                  {loan.penaltyAmount > 0 && (
                    <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                        <div>
                          <p className="font-semibold text-destructive">Overdue Penalty</p>
                          <p className="text-lg font-bold text-destructive">
                            {loan.penaltyAmount.toFixed(2)} RON
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
