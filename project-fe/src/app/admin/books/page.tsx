"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookAPI, categoryAPI } from "@/lib/api";
import { Book, Category } from "@/types";
import { Navigation } from "@/components/Navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Library, Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function AdminBooksPage() {
  const queryClient = useQueryClient();
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    bookId: number | null;
    bookTitle: string;
  }>({
    open: false,
    bookId: null,
    bookTitle: "",
  });

  const { data: books, isLoading } = useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: () => bookAPI.getAll().then((res) => res.data),
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => bookAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      setDeleteConfirm({ open: false, bookId: null, bookTitle: "" });
      toast.success("Book deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete book");
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => bookAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      setShowForm(false);
      setEditingBook(null);
      toast.success("Book created successfully");
    },
    onError: () => {
      toast.error("Failed to create book");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      bookAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      setShowForm(false);
      setEditingBook(null);
      toast.success("Book updated successfully");
    },
    onError: () => {
      toast.error("Failed to update book");
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // Handle categoryId - if it's "all", remove it
    const categoryId = formData.get("categoryId");
    if (categoryId === "all") {
      formData.delete("categoryId");
    }

    // Ensure pageCount is properly set
    const pageCount = formData.get("pageCount");
    if (pageCount) {
      formData.set("pageCount", pageCount.toString());
    }

    // Handle numberOfCopies for both new and existing books
    const bookType = formData.get("bookType") as string;
    const numberOfCopies = formData.get("numberOfCopies");

    if (bookType === "physical" || bookType === "both") {
      if (numberOfCopies && parseInt(numberOfCopies as string) > 0) {
        formData.set("numberOfCopies", numberOfCopies.toString());
      } else {
        formData.set("numberOfCopies", "0");
      }
    } else {
      formData.delete("numberOfCopies");
    }

    if (editingBook) {
      updateMutation.mutate({ id: editingBook.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Book Management
            </h1>
            <p className="text-muted-foreground">
              Add, edit, and manage books in the library
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingBook(null);
              setShowForm(true);
            }}
            size="lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Book
          </Button>
        </div>

        {/* Books Table */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Library className="h-5 w-5" />
              <CardTitle>All Books</CardTitle>
            </div>
            <CardDescription>
              {books?.length || 0} book{books?.length !== 1 ? "s" : ""} in the
              library
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-pulse text-muted-foreground">
                  Loading books...
                </div>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {books?.map((book) => (
                      <TableRow key={book.id}>
                        <TableCell className="font-medium">
                          {book.title}
                        </TableCell>
                        <TableCell>{book.author}</TableCell>
                        <TableCell>
                          {book.category ? (
                            <Badge variant="secondary">
                              {book.category.name}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-primary">
                            {book.availableCopies || 0}
                          </span>
                          <span className="text-muted-foreground">
                            {" "}
                            / {book.totalCopies || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Link href={`/books/${book.id}`}>
                              <Button size="sm" variant="outline">
                                View
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingBook(book);
                                setShowForm(true);
                              }}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setDeleteConfirm({
                                  open: true,
                                  bookId: book.id,
                                  bookTitle: book.title,
                                });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add/Edit Book Dialog */}
        <Dialog
          open={showForm}
          onOpenChange={(open) => {
            setShowForm(open);
            if (!open) {
              setEditingBook(null);
            } else {
              // Initialize PDF section visibility when dialog opens
              setTimeout(() => {
                const pdfSection = document.getElementById("pdfSection");
                if (pdfSection) {
                  const bookType = editingBook
                    ? editingBook.pdfPath && (editingBook.totalCopies || 0) > 0
                      ? "both"
                      : editingBook.pdfPath
                      ? "ebook"
                      : "physical"
                    : "physical";
                  pdfSection.style.display = bookType === "physical" ? "none" : "block";
                }
              }, 50);
            }
          }}
        >
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBook ? "Edit Book" : "Add New Book"}
              </DialogTitle>
              <DialogDescription>
                {editingBook
                  ? "Update the book information below."
                  : "Fill in the details to add a new book to the library."}
              </DialogDescription>
            </DialogHeader>
            <form
              key={editingBook?.id || "new"}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    defaultValue={editingBook?.title}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Author *</Label>
                  <Input
                    id="author"
                    name="author"
                    required
                    defaultValue={editingBook?.author}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publisher">Publisher</Label>
                  <Input
                    id="publisher"
                    name="publisher"
                    defaultValue={editingBook?.publisher}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="collection">Collection</Label>
                  <Input
                    id="collection"
                    name="collection"
                    defaultValue={editingBook?.collection}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edition">Edition</Label>
                  <Input
                    id="edition"
                    name="edition"
                    defaultValue={editingBook?.edition}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="isbn">ISBN</Label>
                  <Input
                    id="isbn"
                    name="isbn"
                    defaultValue={editingBook?.isbn}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="translator">Translator</Label>
                  <Input
                    id="translator"
                    name="translator"
                    defaultValue={editingBook?.translator}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pageCount">Page Count</Label>
                  <Input
                    id="pageCount"
                    name="pageCount"
                    type="number"
                    defaultValue={editingBook?.pageCount}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="format">Format</Label>
                  <Input
                    id="format"
                    name="format"
                    placeholder="e.g., 13 x 20 cm"
                    defaultValue={editingBook?.format}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coverType">Cover Type</Label>
                  <Input
                    id="coverType"
                    name="coverType"
                    placeholder="e.g., Brosata"
                    defaultValue={editingBook?.coverType}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publicationDate">Publication Date</Label>
                  <Input
                    id="publicationDate"
                    name="publicationDate"
                    type="date"
                    defaultValue={
                      editingBook?.publicationDate
                        ? editingBook.publicationDate.split("T")[0]
                        : ""
                    }
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoryId">Category</Label>
                  <Select
                    name="categoryId"
                    key={editingBook?.id || "new"}
                    defaultValue={
                      editingBook?.category?.id
                        ? editingBook.category.id.toString()
                        : "all"
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">No Category</SelectItem>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Book Type and Copies Section */}
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="bookType">Book Type *</Label>
                  <Select
                    name="bookType"
                    key={`bookType-${editingBook?.id || "new"}`}
                    defaultValue={
                      editingBook
                        ? editingBook.pdfPath &&
                          (editingBook.totalCopies || 0) > 0
                          ? "both"
                          : editingBook.pdfPath
                          ? "ebook"
                          : "physical"
                        : "physical"
                    }
                    required
                    onValueChange={(value) => {
                      const copiesSection =
                        document.getElementById("copiesSection");
                      const pdfSection =
                        document.getElementById("pdfSection");
                      
                      if (copiesSection) {
                        if (value === "ebook") {
                          copiesSection.style.display = "none";
                          const copiesInput = document.getElementById(
                            "numberOfCopies"
                          ) as HTMLInputElement;
                          if (copiesInput) copiesInput.value = "0";
                        } else {
                          copiesSection.style.display = "block";
                        }
                      }
                      
                      if (pdfSection) {
                        if (value === "physical") {
                          pdfSection.style.display = "none";
                        } else {
                          pdfSection.style.display = "block";
                        }
                      }
                    }}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select book type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="physical">
                        Physical Book Only
                      </SelectItem>
                      <SelectItem value="ebook">Ebook Only (PDF)</SelectItem>
                      <SelectItem value="both">
                        Both Physical & Ebook
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div
                  className="space-y-2 col-span-2"
                  id="copiesSection"
                  style={{
                    display:
                      editingBook &&
                      !editingBook.pdfPath &&
                      (editingBook.totalCopies || 0) === 0
                        ? "none"
                        : editingBook &&
                          editingBook.pdfPath &&
                          (editingBook.totalCopies || 0) === 0
                        ? "none"
                        : "block",
                  }}
                >
                  <Label htmlFor="numberOfCopies">
                    {editingBook
                      ? "Add More Physical Copies"
                      : "Number of Physical Copies *"}
                  </Label>
                  <Input
                    id="numberOfCopies"
                    name="numberOfCopies"
                    type="number"
                    min="0"
                    defaultValue={editingBook ? "0" : "1"}
                    placeholder={
                      editingBook
                        ? "Enter additional copies to add (e.g., 10)"
                        : "Enter number of copies (e.g., 100)"
                    }
                    className="h-11"
                    required={!editingBook}
                  />
                  <p className="text-xs text-muted-foreground">
                    {editingBook ? (
                      <>
                        Current total: {editingBook.totalCopies || 0} copies.
                        Enter the number of additional copies you want to add.
                      </>
                    ) : (
                      "Enter the number of physical copies you want to add. For example, if you have 100 copies, enter 100."
                    )}
                  </p>
                </div>
                
                {/* PDF File Section - Only for ebook or both */}
                <div
                  className="space-y-2 col-span-2"
                  id="pdfSection"
                  style={{
                    display: (() => {
                      const bookType = editingBook
                        ? editingBook.pdfPath && (editingBook.totalCopies || 0) > 0
                          ? "both"
                          : editingBook.pdfPath
                          ? "ebook"
                          : "physical"
                        : "physical";
                      return bookType === "physical" ? "none" : "block";
                    })(),
                  }}
                >
                  <Label htmlFor="pdfFile">PDF File</Label>
                  <Input
                    id="pdfFile"
                    name="pdfFile"
                    type="file"
                    accept=".pdf"
                    className="h-11"
                  />
                  <p className="text-xs text-muted-foreground">
                    Upload PDF file for ebook version. Only shown for ebook or both physical & ebook.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingBook(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {editingBook ? "Update" : "Create"} Book
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={deleteConfirm.open}
          onOpenChange={(open) =>
            setDeleteConfirm({ open, bookId: null, bookTitle: "" })
          }
          onConfirm={() => {
            if (deleteConfirm.bookId) {
              deleteMutation.mutate(deleteConfirm.bookId);
            }
          }}
          title="Delete Book"
          description={`Are you sure you want to delete "${deleteConfirm.bookTitle}"? This action cannot be undone and will permanently remove the book from the library.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="destructive"
        />
      </div>
    </div>
  );
}
