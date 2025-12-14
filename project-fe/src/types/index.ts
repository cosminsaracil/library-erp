export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  isActive: boolean;
  role: 'USER' | 'ADMIN';
  idDocumentPath?: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface PhysicalCopy {
  id: number;
  copyNumber: string;
  status: 'AVAILABLE' | 'BORROWED';
}

export interface Book {
  id: number;
  title: string;
  author: string;
  publisher?: string;
  collection?: string;
  edition?: string;
  isbn?: string;
  translator?: string;
  pageCount?: number;
  format?: string;
  coverType?: string;
  publicationDate?: string;
  category?: Category; // Deprecated - use categories instead
  categories?: Category[]; // Multiple categories support
  pdfPath?: string;
  availableCopies?: number;
  totalCopies?: number;
  physicalCopies?: PhysicalCopy[];
}

export interface Loan {
  id: number;
  user: User;
  book: Book;
  copyNumber: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  penaltyAmount: number;
}

export interface AuthResponse {
  token: string;
  type: string;
  user: User;
}

