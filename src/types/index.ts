export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  wishlist?: Wishlist;
  eventId?: string;
}

export interface Wishlist {
  wishText: string;
  link?: string;
}

export interface Event {
  id: string;
  name: string;
  budgetLimit: number;
  registrationDeadline: string;
  status: 'draft' | 'open' | 'closed' | 'assigned';
  participantCount?: number;
}

export interface Assignment {
  receiverNumber: number;
  receiverWishlist: Wishlist;
}

export interface FullAssignment {
  santa: {
    id: string;
    name: string;
    email: string;
    wishlist: Wishlist;
  };
  receiver: {
    id: string;
    name: string;
    email: string;
    wishlist: Wishlist;
  };
  receiverNumber: number;
}

export interface AuthResponse {
  user: User;
}

export interface ErrorResponse {
  message: string;
  errors?: string[];
}
