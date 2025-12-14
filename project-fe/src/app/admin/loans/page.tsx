'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loanAPI, userAPI, bookAPI } from '@/lib/api';
import { Loan, User, Book } from '@/types';
import { format } from 'date-fns';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Plus, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLoansPage() {
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: activeLoans, isLoading: loadingLoans } = useQuery<Loan[]>({
    queryKey: ['activeLoans'],
    queryFn: () => loanAPI.getActive().then(res => res.data),
  });

  const { data: overdueLoans, isLoading: loadingOverdue } = useQuery<Loan[]>({
    queryKey: ['overdueLoans'],
    queryFn: () => loanAPI.getOverdue().then(res => res.data),
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => userAPI.getAll().then(res => res.data),
  });

  const { data: books } = useQuery<Book[]>({
    queryKey: ['books'],
    queryFn: async () => {
      const booksData = await bookAPI.getAll().then(res => res.data);
      const booksWithCopies = await Promise.all(
        booksData.map(async (book) => {
          try {
            const copies = await bookAPI.getCopies(book.id).then(res => res.data);
            return { ...book, physicalCopies: copies };
          } catch {
            return book;
          }
        })
      );
      return booksWithCopies;
    },
  });

  const returnMutation = useMutation({
    mutationFn: (id: number) => loanAPI.returnBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeLoans'] });
      queryClient.invalidateQueries({ queryKey: ['overdueLoans'] });
      toast.success('Book returned successfully');
    },
    onError: () => {
      toast.error('Failed to return book');
    },
  });

  const createLoanMutation = useMutation({
    mutationFn: (data: {
      userId: number;
      copyId: number;
      borrowDate: string;
      dueDate: string;
    }) => loanAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeLoans'] });
      setShowCreateForm(false);
      toast.success('Loan created successfully');
    },
    onError: () => {
      toast.error('Failed to create loan');
    },
  });

  const handleCreateLoan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      userId: parseInt(formData.get('userId') as string),
      copyId: parseInt(formData.get('copyId') as string),
      borrowDate: formData.get('borrowDate') as string,
      dueDate: formData.get('dueDate') as string,
    };
    createLoanMutation.mutate(data);
  };

  const availableCopies = books?.flatMap((book) =>
    book.physicalCopies?.filter((c) => c.status === 'AVAILABLE') || []
  ) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Loan Management</h1>
            <p className="text-muted-foreground">Manage all book loans and returns</p>
          </div>
          <Button onClick={() => setShowCreateForm(true)} size="lg">
            <Plus className="h-4 w-4 mr-2" />
            Create Loan
          </Button>
        </div>

        {/* Overdue Loans */}
        {overdueLoans && overdueLoans.length > 0 && (
          <Card className="mb-8 border-2 border-destructive/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <CardTitle className="text-destructive">Overdue Loans</CardTitle>
              </div>
              <CardDescription>
                {overdueLoans.length} loan{overdueLoans.length !== 1 ? 's' : ''} past due date
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Book</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Penalty</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overdueLoans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell className="font-medium">{loan.user.username}</TableCell>
                        <TableCell>{loan.book.title}</TableCell>
                        <TableCell>
                          {format(new Date(loan.dueDate), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>
                          <span className="font-bold text-destructive">
                            {loan.penaltyAmount.toFixed(2)} RON
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => returnMutation.mutate(loan.id)}
                            disabled={returnMutation.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Return
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Loans */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              <CardTitle>Active Loans</CardTitle>
            </div>
            <CardDescription>
              {activeLoans?.length || 0} active loan{activeLoans?.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loadingLoans ? (
              <div className="text-center py-12">
                <div className="animate-pulse text-muted-foreground">Loading loans...</div>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Book</TableHead>
                      <TableHead>Borrow Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeLoans?.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell className="font-medium">{loan.user.username}</TableCell>
                        <TableCell>{loan.book.title}</TableCell>
                        <TableCell>
                          {format(new Date(loan.borrowDate), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>
                          {format(new Date(loan.dueDate), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => returnMutation.mutate(loan.id)}
                            disabled={returnMutation.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Return
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Loan Dialog */}
        <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Loan</DialogTitle>
              <DialogDescription>
                Assign a book to a user with borrow and due dates.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateLoan} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userId">User *</Label>
                <Select name="userId" required>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select User" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.filter((u) => u.isActive).map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.username} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="copyId">Book Copy *</Label>
                <Select name="copyId" required>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select Available Copy" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCopies.map((copy) => {
                      const book = books?.find((b) =>
                        b.physicalCopies?.some((c) => c.id === copy.id)
                      );
                      return (
                        <SelectItem key={copy.id} value={copy.id.toString()}>
                          {book?.title} - {copy.copyNumber}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="borrowDate">Borrow Date *</Label>
                  <Input
                    name="borrowDate"
                    type="date"
                    required
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date *</Label>
                  <Input
                    name="dueDate"
                    type="date"
                    required
                    defaultValue={
                      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                        .toISOString()
                        .split('T')[0]
                    }
                    className="h-11"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createLoanMutation.isPending}
                >
                  Create Loan
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
