'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { bookAPI } from '@/lib/api';
import { Book } from '@/types';
import { format } from 'date-fns';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Download, BookOpen, Calendar, Building2, Hash, User, FileText, Ruler, Package } from 'lucide-react';

export default function BookDetailPage() {
  const params = useParams();
  const bookId = parseInt(params.id as string);

  const { data: book, isLoading } = useQuery<Book>({
    queryKey: ['book', bookId],
    queryFn: () => bookAPI.getById(bookId).then(res => res.data),
  });

  const handleDownloadPDF = async () => {
    if (!book?.pdfPath) return;
    try {
      const response = await bookAPI.downloadPDF(bookId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${book.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to download PDF');
    }
  };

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

  if (!book) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <Navigation />
        <div className="min-h-screen flex items-center justify-center">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-lg font-medium">Book not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/books">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Books
          </Button>
        </Link>

        <Card className="border-2">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-4xl mb-2">{book.title}</CardTitle>
                <CardDescription className="text-xl">by {book.author}</CardDescription>
              </div>
              {book.category && (
                <Badge variant="secondary" className="ml-4 text-base px-3 py-1">
                  {book.category.name}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {book.publisher && (
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Publisher</p>
                    <p className="font-medium">{book.publisher}</p>
                  </div>
                </div>
              )}
              {book.collection && (
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Collection</p>
                    <p className="font-medium">{book.collection}</p>
                  </div>
                </div>
              )}
              {book.edition && (
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Edition</p>
                    <p className="font-medium">{book.edition}</p>
                  </div>
                </div>
              )}
              {book.isbn && (
                <div className="flex items-start gap-3">
                  <Hash className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">ISBN</p>
                    <p className="font-medium">{book.isbn}</p>
                  </div>
                </div>
              )}
              {book.translator && (
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Translator</p>
                    <p className="font-medium">{book.translator}</p>
                  </div>
                </div>
              )}
              {book.pageCount && (
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Pages</p>
                    <p className="font-medium">{book.pageCount}</p>
                  </div>
                </div>
              )}
              {book.format && (
                <div className="flex items-start gap-3">
                  <Ruler className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Format</p>
                    <p className="font-medium">{book.format}</p>
                  </div>
                </div>
              )}
              {book.coverType && (
                <div className="flex items-start gap-3">
                  <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Cover Type</p>
                    <p className="font-medium">{book.coverType}</p>
                  </div>
                </div>
              )}
              {book.publicationDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Published</p>
                    <p className="font-medium">
                      {format(new Date(book.publicationDate), 'MMMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <Separator />

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Availability</p>
                <p className="text-2xl font-bold">
                  <span className="text-primary">{book.availableCopies || 0}</span>
                  <span className="text-muted-foreground"> / {book.totalCopies || 0} copies</span>
                </p>
              </div>
              {book.pdfPath && (
                <Button onClick={handleDownloadPDF} size="lg" className="gap-2">
                  <Download className="h-4 w-4" />
                  Download PDF
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
