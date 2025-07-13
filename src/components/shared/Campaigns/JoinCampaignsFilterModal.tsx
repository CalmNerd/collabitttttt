import React, { useState, useEffect } from 'react';
import MultipleSelector, { Option } from '@/components/ui/multiselect';
import { CampaignFilters } from '@/lib/types/campaign';
import { usePathname } from 'next/navigation';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: CampaignFilters) => void;
  onReset: () => void;
  currentFilters: CampaignFilters;
}

const defaultFilters: CampaignFilters = {
  page: 1,
  limit: 10,
  orderBy: 'endDate',
  orderDirection: 'ASC',
  status: 'ongoing'
};

const JoinCampaignsFilterModal = ({ isOpen, onClose, onApply, onReset, currentFilters }: FilterModalProps) => {
  const [localFilters, setLocalFilters] = useState<CampaignFilters>(currentFilters);
  const [priceError, setPriceError] = useState<string>('');
  const isBrand = usePathname().startsWith('/brand');

  // Update local filters when currentFilters change
  useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters]);

  const nicheOptions: Option[] = [
    { value: 'fashion', label: 'Fashion' },
    { value: 'beauty', label: 'Beauty' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'tech', label: 'Technology' },
    { value: 'food', label: 'Food' },
    { value: 'travel', label: 'Travel' },
    { value: 'health', label: 'Health' },
    { value: 'sports', label: 'Sports' },
    { value: 'music', label: 'Music' },
    { value: 'art', label: 'Art' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'other', label: 'Other' }
  ];

  const collaborationOptions = [
    { value: 'paid', label: 'Paid' },
    { value: 'barter', label: 'Barter' },
    { value: 'both', label: 'Both' }
  ];

  const sortOptions = [
    { value: 'startDate', label: 'Start Date' },
    { value: 'endDate', label: 'End Date' },
    { value: 'createdAt', label: 'Created Date' }
  ];

  const statusOptions = [
    { value: 'ongoing', label: 'Ongoing' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'past', label: 'Past' },
    { value: 'all', label: 'All' }
  ];

  const handleCollaborationTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value === '' ? undefined : e.target.value as 'paid' | 'barter' | 'both';
    setLocalFilters({ ...localFilters, collaborationType: value });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, orderBy: e.target.value });
  };

  const handleSortDirectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, orderDirection: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, status: e.target.value });
  };

  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    const numValue = value === '' ? undefined : Number(value);
    const newFilters = { 
      ...localFilters, 
      [type === 'min' ? 'minPrice' : 'maxPrice']: numValue 
    };
    
    // Validate price range
    if (newFilters.minPrice && newFilters.maxPrice) {
      if (newFilters.minPrice >= newFilters.maxPrice) {
        setPriceError('Minimum price must be less than maximum price');
      } else if (newFilters.minPrice < 0 || newFilters.maxPrice < 0) {
        setPriceError('Price cannot be negative');
      } else {
        setPriceError('');
      }
    } else {
      setPriceError('');
    }
    
    setLocalFilters(newFilters);
  };

  const handleNegotiableChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value === '' ? undefined : e.target.value === 'true';
    setLocalFilters({ ...localFilters, isNegotiable: value });
  };

  const handleReset = () => {
    setLocalFilters(defaultFilters);
    setPriceError('');
    onReset();
    onClose();
  };

  const handleApply = () => {
    // Don't apply if there are validation errors
    if (priceError) {
      return;
    }
    onApply(localFilters);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-[500px] max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-[#2C3E42]">Advanced Filters</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Brand Filter Switch - Only visible for brand users */}
          {isBrand && (
            <div className="flex items-center justify-between py-2 border-b">
              <label className="text-sm font-medium text-gray-700">Show Only My Campaigns</label>
              <button
                onClick={() => setLocalFilters(prev => ({ ...prev, isBrand: prev.isBrand === 'true' ? undefined : 'true' }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${localFilters.isBrand === 'true' ? 'bg-[#279C9C]' : 'bg-gray-200'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${localFilters.isBrand === 'true' ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>
          )}

          {/* Collaboration Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Collaboration Type</label>
            <select
              value={localFilters.collaborationType || ''}
              onChange={handleCollaborationTypeChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent"
            >
              <option value="">Any</option>
              {collaborationOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range (₹)</label>
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="number"
                  placeholder="Min Price"
                  value={localFilters.minPrice || ''}
                  onChange={(e) => handlePriceChange('min', e.target.value)}
                  min={0}
                  className={`w-full px-3 py-2 border ${priceError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent`}
                />
              </div>
              <div className="flex-1">
                <input
                  type="number"
                  placeholder="Max Price"
                  value={localFilters.maxPrice || ''}
                  onChange={(e) => handlePriceChange('max', e.target.value)}
                  min={0}
                  className={`w-full px-3 py-2 border ${priceError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent`}
                />
              </div>
            </div>
            {priceError && (
              <p className="mt-1 text-sm text-red-500">{priceError}</p>
            )}
          </div>

          {/* Negotiability */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Payment Negotiability</label>
            <select
              value={localFilters.isNegotiable?.toString() || ''}
              onChange={handleNegotiableChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent"
            >
              <option value="">Any</option>
              <option value="true">Negotiable</option>
              <option value="false">Non-Negotiable</option>
            </select>
          </div>

          {/* Niche Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Niche</label>
            <MultipleSelector
              value={localFilters.niche ? localFilters.niche.toString().split(',').map(n => ({ value: n, label: n.charAt(0).toUpperCase() + n.slice(1) })) : []}
              onChange={(selected: Option[]) => setLocalFilters({ ...localFilters, niche: selected.map(s => s.value).join(',') })}
              options={nicheOptions}
              placeholder="Select niches..."
              className="w-full"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={localFilters.status}
              onChange={handleStatusChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={localFilters.orderBy}
              onChange={handleSortChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Direction */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort Direction</label>
            <select
              value={localFilters.orderDirection}
              onChange={handleSortDirectionChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#279C9C] focus:border-transparent"
            >
              <option value="DESC">Newest First</option>
              <option value="ASC">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={() => {
              const resetFilters = { ...defaultFilters };
              // Preserve isBrand filter for brand users when resetting
              if (isBrand && localFilters.isBrand === 'true') {
                resetFilters.isBrand = 'true';
              }
              setLocalFilters(resetFilters);
              onReset();
              onClose();
            }}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Reset Filters
          </button>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={!!priceError}
              className={`px-4 py-2 ${priceError ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#279C9C] hover:bg-[#279C9C]/90'} text-white rounded-md`}
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinCampaignsFilterModal; 