import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '@/hooks/useAuth';
import { cartApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface CartItem {
  id: string;
  leadId: string;
  addedAt: string;
  lead: {
    id: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    qualityScore: number;
    price: number;
    status: string;
  };
}

interface CartContextType {
  items: CartItem[];
  totalAmount: number;
  itemCount: number;
  isLoading: boolean;
  addToCart: (leadId: string) => Promise<void>;
  removeFromCart: (leadId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<void>;
  isInCart: (leadId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: cartData, isLoading } = useQuery(
    'cart',
    cartApi.getCart,
    {
      enabled: !!user, // Only fetch cart data if user is authenticated
      refetchInterval: 30000,
      onError: () => {
        // Silently handle cart errors
      }
    }
  );

  const addToCartMutation = useMutation(cartApi.addToCart, {
    onSuccess: () => {
      toast.success('Lead added to cart');
      queryClient.invalidateQueries('cart');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to add to cart');
    },
  });

  const removeFromCartMutation = useMutation(cartApi.removeFromCart, {
    onSuccess: () => {
      toast.success('Lead removed from cart');
      queryClient.invalidateQueries('cart');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to remove from cart');
    },
  });

  const clearCartMutation = useMutation(cartApi.clearCart, {
    onSuccess: () => {
      toast.success('Cart cleared');
      queryClient.invalidateQueries('cart');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to clear cart');
    },
  });

  const checkoutMutation = useMutation(cartApi.checkout, {
    onSuccess: (response) => {
      const data = response.data;
      toast.success(`Successfully purchased ${data.transactionCount} leads for R${data.totalAmount.toFixed(2)}`);
      queryClient.invalidateQueries('cart');
      queryClient.invalidateQueries('wallet-balance');
      queryClient.invalidateQueries('purchased-leads');
      queryClient.invalidateQueries('available-leads');
    },
    onError: (error: any) => {
      const errorData = error.response?.data;
      if (errorData?.shortfall) {
        toast.error(`Insufficient balance. Need R${errorData.shortfall.toFixed(2)} more.`);
      } else {
        toast.error(errorData?.error || 'Checkout failed');
      }
    },
  });

  const items = user ? (cartData?.data?.items || []) : [];
  const totalAmount = user ? (cartData?.data?.totalAmount || 0) : 0;
  const itemCount = user ? (cartData?.data?.itemCount || 0) : 0;

  const addToCart = async (leadId: string) => {
    if (!user) {
      toast.error('Please sign in to add leads to cart');
      return;
    }
    await addToCartMutation.mutateAsync(leadId);
  };

  const removeFromCart = async (leadId: string) => {
    if (!user) {
      return;
    }
    await removeFromCartMutation.mutateAsync(leadId);
  };

  const clearCart = async () => {
    if (!user) {
      return;
    }
    await clearCartMutation.mutateAsync();
  };

  const checkout = async () => {
    if (!user) {
      toast.error('Please sign in to checkout');
      return;
    }
    await checkoutMutation.mutateAsync();
  };

  const isInCart = (leadId: string) => {
    if (!user) return false;
    return items.some((item: CartItem) => item.leadId === leadId);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalAmount,
        itemCount,
        isLoading,
        addToCart,
        removeFromCart,
        clearCart,
        checkout,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}