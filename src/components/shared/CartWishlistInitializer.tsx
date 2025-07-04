"use client";
import { useEffect } from 'react';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { useAuth } from '@/hooks/useAuth';
import { usePathname } from 'next/navigation';

const CartWishlistInitializer = () => {
  const pathname = usePathname();
  const currentRole = pathname.split('/')[1];
  const { user } = useAuth();
  const { fetchCart } = useCart();
  const { fetchWishlist } = useWishlist();

  useEffect(() => {
    // Don't initialize on auth pages (login/signup) or user pages
    const isAuthPage = pathname.includes('login') || pathname.includes('signup');
    if (user && currentRole !== 'user' && !isAuthPage) {
      // Initialize cart and wishlist counts when user is authenticated and not on auth pages
      fetchCart();
      fetchWishlist();
    }
  }, [user, fetchCart, fetchWishlist, pathname, currentRole]);

  return null;
};

export default CartWishlistInitializer; 