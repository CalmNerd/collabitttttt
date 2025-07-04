import React, { useState } from 'react';
import MultipleSelector, { Option } from '@/components/ui/multiselect';
import { CampaignFilters } from '@/lib/types/campaign';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: CampaignFilters) => void;
  onReset: () => void;
  currentFilters: CampaignFilters;
}

const defaultFilters: CampaignFilters = {
  page: 1,
  limit: 10
};

const JoinCampaignsFilterModal = ({ isOpen, onClose, onApply, onReset, currentFilters }: FilterModalProps) => {
  const [localFilters, setLocalFilters] = useState<CampaignFilters>(currentFilters);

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

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, orderBy: e.target.value });
  };

  const handleSortDirectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, orderDirection: e.target.value });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalFilters({ ...localFilters, status: e.target.value });
  };

  const handleReset = () => {
    setLocalFilters(defaultFilters);
    onReset();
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
          {/* Niche Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Niche</label>
            <MultipleSelector
              value={localFilters.niche ? localFilters.niche.split(',').map(n => ({ value: n, label: n.charAt(0).toUpperCase() + n.slice(1) })) : []}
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
            onClick={handleReset}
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
              onClick={() => {
                onApply(localFilters);
                onClose();
              }}
              className="px-4 py-2 bg-[#279C9C] text-white rounded-md hover:bg-[#1e7b7b]"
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