'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { bookAPI, categoryAPI } from '@/lib/api';
import { Book, Category } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useAuthContext } from '@/contexts/AuthContext';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Navigation } from '@/components/Navigation';
import { Search, BookOpen, Download, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function BooksPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isInitialized } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('all');
  const [publisher, setPublisher] = useState('');
  const [collection, setCollection] = useState('');
  const [year, setYear] = useState<number | undefined>();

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

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then(res => res.data),
  });

  const { data: books, isLoading } = useQuery<Book[]>({
    queryKey: ['books', searchQuery, author, category, publisher, collection, year],
    queryFn: () => bookAPI.search({
      query: searchQuery || undefined,
      author: author || undefined,
      category: category === 'all' ? undefined : category,
      publisher: publisher || undefined,
      collection: collection || undefined,
      year: year,
    }).then(res => res.data),
  });

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const handleDownloadPDF = async (bookId: number, title: string) => {
    try {
      const response = await bookAPI.downloadPDF(bookId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to download PDF');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Browse Books</h1>
          <p className="text-muted-foreground">Discover and explore our collection</p>
        </div>

        {/* Search Filters */}
        <Card className="mb-8 border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search & Filter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <Input
                type="text"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11"
              />
              <Input
                type="text"
                placeholder="Author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="h-11"
              />
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="text"
                placeholder="Publisher"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="h-11"
              />
              <Input
                type="number"
                placeholder="Year"
                value={year || ''}
                onChange={(e) => setYear(e.target.value ? parseInt(e.target.value) : undefined)}
                className="h-11"
              />
            </div>
          </CardContent>
        </Card>

        {/* Books Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-pulse text-muted-foreground">Loading books...</div>
          </div>
        ) : books && books.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No books found</p>
              <p className="text-muted-foreground">Try adjusting your search filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books?.map((book) => (
              <Card key={book.id} className="hover:shadow-lg transition-all duration-200 border-2 hover:border-primary/50">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-1 line-clamp-2">{book.title}</CardTitle>
                      <CardDescription className="text-base">by {book.author}</CardDescription>
                    </div>
                    {book.pdfPath && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDownloadPDF(book.id, book.title)}
                        className="shrink-0"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {book.category && (
                    <Badge variant="secondary" className="w-fit">
                      {book.category.name}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {book.publicationDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>Published: {format(new Date(book.publicationDate), 'yyyy')}</span>
                      </div>
                    )}
                    {book.publisher && (
                      <p className="truncate">Publisher: {book.publisher}</p>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-medium text-primary">
                      {book.availableCopies || 0}
                    </span>
                    <span className="text-muted-foreground"> / {book.totalCopies || 0} available</span>
                  </div>
                  <Link href={`/books/${book.id}`}>
                    <Button size="sm">View Details</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
