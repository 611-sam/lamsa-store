export interface IAddress {
  fullName?: string;
  phone?: string;
  city?: string;
  street?: string;
  notes?: string;
}

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  confirmOTP?: string;
  role?: string;
  phone?: string;
  address?: IAddress;
  theme?: 'dark' | 'light';
  image?: { url?: string; public_id?: string };
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
