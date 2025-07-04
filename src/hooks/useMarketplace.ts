import { useState, useCallback, useEffect } from 'react';
import { useInfluencerStore } from '@/stores/influencer';
import { InfluencerFilters } from '@/types/influencer';
import { useCart } from './useCart';

export const useMarketplace = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastAddedName, setLastAddedName] = useState('');
  const [addedInfluencers, setAddedInfluencers] = useState<Set<number>>(new Set());

  const {
    influencers,
    totalPages,
    currentPage,
    totalItems,
    itemsPerPage,
    loading,
    error,
    filters,
    fetchInfluencers,
    setFilters,
    clearFilters,
  } = useInfluencerStore();

  const { addToCart, loading: cartLoading } = useCart();

  useEffect(() => {
    // Always fetch fresh data when component mounts
    fetchInfluencers();
  }, [fetchInfluencers]);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    if (!searchQuery.trim()) {
      return;
    }

    await fetchInfluencers({ ...filters, search: searchQuery.trim() });
  }, [searchQuery, filters, fetchInfluencers]);

  const handleFilterChange = useCallback(async (newFilters: InfluencerFilters) => {
    setFilters(newFilters);
    await fetchInfluencers(newFilters);
  }, [setFilters, fetchInfluencers]);

  const handleClearFilters = useCallback(async () => {
    setSearchQuery('');
    clearFilters();
    await fetchInfluencers();
  }, [clearFilters, fetchInfluencers]);

  const handleAddToCart = useCallback(async (influencerId: number) => {
    try {
      await addToCart(influencerId);
      
      setAddedInfluencers(prev => {
        const updated = new Set(prev);
        updated.add(influencerId);
        // localStorage.setItem('addedInfluencers', JSON.stringify(Array.from(updated)));
        return updated;
      });

      const influencer = influencers.find(inf => inf.influencerId === influencerId);
      if (influencer) {
        setLastAddedName(influencer.fullName || 'Influencer');
      }

      setShowSuccessModal(true);
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  }, [influencers, addToCart]);

  return {
    searchQuery,
    setSearchQuery,
    cartLoading,
    showSuccessModal,
    setShowSuccessModal,
    lastAddedName,
    addedInfluencers,
    influencers,
    totalPages,
    currentPage,
    totalItems,
    itemsPerPage,
    loading,
    error,
    filters,
    handleSearch,
    handleFilterChange,
    handleClearFilters,
    addToCart: handleAddToCart,
  };
}; 