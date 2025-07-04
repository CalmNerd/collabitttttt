"use client";
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { InfluencerFilters } from '@/types/influencer';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';

interface AdvancedFiltersPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: InfluencerFilters) => void;
  currentFilters?: InfluencerFilters;
}

const AGE_PRESETS = [
  { label: '18-25', range: [18, 25] as [number, number] },
  { label: '25-35', range: [25, 35] as [number, number] },
  { label: '35-50', range: [35, 50] as [number, number] },
  { label: '50+', range: [50, 100] as [number, number] },
] as const;

const FOLLOWER_PRESETS = [
  { label: '1K-10K', range: [1000, 10000] as [number, number] },
  { label: '10K-50K', range: [10000, 50000] as [number, number] },
  { label: '50K-100K', range: [50000, 100000] as [number, number] },
  { label: '100K-1M', range: [100000, 1000000] as [number, number] },
  { label: '1M+', range: [1000000, 10000000] as [number, number] },
] as const;

const COLLABORATOR_TYPES = [
  { label: 'Paid', value: 'paid' },
  { label: 'Barter', value: 'barter' },
  { label: 'Both', value: 'both' },
] as const;

const AdvancedFiltersPopup: React.FC<AdvancedFiltersPopupProps> = ({
  isOpen,
  onClose,
  onApplyFilters,
  currentFilters
}) => {
  const [selectedGender, setSelectedGender] = useState<string>('');
  const [ageRange, setAgeRange] = useState<[number, number]>([18, 100]);
  const [followerRange, setFollowerRange] = useState<[number, number]>([1000, 10000000]);
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [collaborationType, setCollaborationType] = useState<string>('');
  const [ageInputs, setAgeInputs] = useState<{ min: string; max: string }>({ min: '18', max: '100' });
  const [followerInputs, setFollowerInputs] = useState<{ min: string; max: string }>({ min: '1000', max: '10000000' });

  // Initialize filters from props
  useEffect(() => {
    if (currentFilters) {
      if (currentFilters.gender) setSelectedGender(currentFilters.gender);
      if (currentFilters.minAge && currentFilters.maxAge) {
        const minAge = currentFilters.minAge;
        const maxAge = currentFilters.maxAge;
        setAgeRange([minAge, maxAge]);
        setAgeInputs({ min: minAge.toString(), max: maxAge.toString() });
      }
      if (currentFilters.minFollowers && currentFilters.maxFollowers) {
        const minFollowers = currentFilters.minFollowers;
        const maxFollowers = currentFilters.maxFollowers;
        setFollowerRange([minFollowers, maxFollowers]);
        setFollowerInputs({ min: minFollowers.toString(), max: maxFollowers.toString() });
      }
      if (currentFilters.niche) setSelectedNiches(currentFilters.niche.split(','));
      if (currentFilters.city) setSelectedCities(currentFilters.city.split(','));
      if (currentFilters.collaborationType) setCollaborationType(currentFilters.collaborationType);
    }
  }, [currentFilters]);

  // Update input values when slider changes
  useEffect(() => {
    setAgeInputs({ min: ageRange[0].toString(), max: ageRange[1].toString() });
  }, [ageRange]);

  useEffect(() => {
    setFollowerInputs({ min: followerRange[0].toString(), max: followerRange[1].toString() });
  }, [followerRange]);

  const niches = [
    'Fashion', 'Beauty', 'Lifestyle', 'Technology', 'Food', 'Travel', 
    'Fitness', 'Gaming', 'Music', 'Art', 'Sports', 'Business'
  ];

  const cities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Lucknow', 'Goa', 'Chennai', 
    'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'
  ];

  const handleGenderChange = (gender: string) => {
    setSelectedGender(selectedGender === gender ? '' : gender);
  };

  const handleNicheToggle = (niche: string) => {
    setSelectedNiches(prev => 
      prev.includes(niche) ? prev.filter(n => n !== niche) : [...prev, niche]
    );
  };

  const handleCityToggle = (city: string) => {
    setSelectedCities(prev => 
      prev.includes(city) ? prev.filter(c => c !== city) : [...prev, city]
    );
  };

  const handleAgeInputChange = (type: 'min' | 'max', value: string) => {
    // Allow free typing
    setAgeInputs(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const handleFollowerInputChange = (type: 'min' | 'max', value: string) => {
    // Allow free typing
    setFollowerInputs(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const handleAgeInputBlur = (type: 'min' | 'max') => {
    const min = parseInt(ageInputs.min);
    const max = parseInt(ageInputs.max);
    
    let newMin = min;
    let newMax = max;

    if (type === 'min') {
      // Apply limits on blur
      if (isNaN(min) || min < 18) {
        newMin = 18;
      } else if (min > max) {
        newMin = max;
      }
    } else {
      // Apply limits on blur
      if (isNaN(max) || max > 100) {
        newMax = 100;
      } else if (max < min) {
        newMax = min;
      }
    }

    // Update both state values
    setAgeRange([newMin, newMax]);
    setAgeInputs({ min: newMin.toString(), max: newMax.toString() });
  };

  const handleFollowerInputBlur = (type: 'min' | 'max') => {
    const min = parseInt(followerInputs.min);
    const max = parseInt(followerInputs.max);
    
    let newMin = min;
    let newMax = max;

    if (type === 'min') {
      // Apply limits on blur
      if (isNaN(min) || min < 1000) {
        newMin = 1000;
      } else if (min > max) {
        newMin = max;
      }
    } else {
      // Apply limits on blur
      if (isNaN(max) || max > 10000000) {
        newMax = 10000000;
      } else if (max < min) {
        newMax = min;
      }
    }

    // Update both state values
    setFollowerRange([newMin, newMax]);
    setFollowerInputs({ min: newMin.toString(), max: newMax.toString() });
  };

  const formatFollowerCount = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  const handleClearAll = () => {
    setSelectedGender('');
    setSelectedNiches([]);
    setSelectedCities([]);
    setAgeRange([18, 100]);
    setFollowerRange([1000, 10000000]);
  };

  const handleCollaborationTypeChange = (type: string) => {
    setCollaborationType(type === collaborationType ? '' : type);
  };

  const handleApplyFilters = () => {
    const filters: InfluencerFilters = {};

    if (selectedGender) filters.gender = selectedGender;
    if (selectedNiches.length > 0) filters.niche = selectedNiches.join(',');
    if (selectedCities.length > 0) filters.city = selectedCities.join(',');
    if (collaborationType) filters.collaborationType = collaborationType;
    
    filters.minAge = ageRange[0];
    filters.maxAge = ageRange[1];
    filters.minFollowers = followerRange[0];
    filters.maxFollowers = followerRange[1];

    onApplyFilters(filters);
    onClose();
  };

  // const handleAgePresetClick = (range: [number, number]) => {
  //   setAgeRange(range);
  // };

  // const handleFollowerPresetClick = (range: [number, number]) => {
  //   setFollowerRange(range);
  // };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white text-black rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold ">ADVANCED FILTERS</h2>
          <button
            onClick={onClose}
            className="hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Filter Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2">
            {/* Audience Gender */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium ">Audience Gender</h3> 
              <div className='h-px bg-black w-full' />
              <div className="flex gap-2 flex-wrap">
                {['Male', 'Female', 'Other'].map((gender) => (
                  <button
                    key={gender}
                    onClick={() => handleGenderChange(gender.toLowerCase())}
                    className={`px-4 py-2 rounded-full font-medium transition-all ${
                      selectedGender === gender.toLowerCase()
                        ? 'bg-orange-500 '
                        : 'border border-orange-500 text-orange-500'
                    }`}
                  >
                    {gender}
                  </button>
                ))}
              </div>
            </div>

            {/* Age Range */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium">Age Range</h3> 
              <div className='h-px bg-black w-full' />
              <div className="px-2 py-4">
                <div className="flex gap-2 flex-wrap mb-4">
                  {AGE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setAgeRange(preset.range);
                        setAgeInputs({ min: preset.range[0].toString(), max: preset.range[1].toString() });
                      }}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                        ageRange[0] === preset.range[0] && ageRange[1] === preset.range[1]
                          ? 'bg-orange-500'
                          : 'border border-orange-500 text-orange-500'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-4 mb-4">
                  <div className="flex-1">
                    <p>Min</p>
                    <input
                      type="number"
                      value={ageInputs.min}
                      onChange={(e) => handleAgeInputChange('min', e.target.value)}
                      onBlur={() => handleAgeInputBlur('min')}
                      className="w-full px-3 py-2 border border-orange-500 rounded"
                      placeholder="Min age"
                    />
                  </div>
                  <div className="flex-1">
                    <p>Max</p>
                    <input
                      type="number"
                      value={ageInputs.max}
                      onChange={(e) => handleAgeInputChange('max', e.target.value)}
                      onBlur={() => handleAgeInputBlur('max')}
                      className="w-full px-3 py-2 border border-orange-500 rounded"
                      placeholder="Max age"
                    />
                  </div>
                </div>
                <Slider
                  range
                  min={18}
                  max={100}
                  value={ageRange}
                  onChange={(value) => {
                    if (Array.isArray(value)) {
                      setAgeRange([value[0], value[1]] as [number, number]);
                    }
                  }}
                  className="my-6"
                  trackStyle={[{ backgroundColor: '#F37321' }]}
                  handleStyle={[
                    { borderColor: '#F37321', backgroundColor: '#F37321' },
                    { borderColor: '#F37321', backgroundColor: '#F37321' }
                  ]}
                  railStyle={{ backgroundColor: '#4B5563' }}
                />
                <div className="flex justify-between text-sm mt-2">
                  <span>{ageRange[0]} years</span>
                  <span>{ageRange[1]} years</span>
                </div>
              </div>
            </div>

            {/* Niches */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium ">Niches</h3> 
              <div className='h-px bg-black w-full' />
              <div className="flex flex-wrap gap-2">
                {niches.map((niche) => (
                  <button
                    key={niche}
                    onClick={() => handleNicheToggle(niche)}
                    className={`px-4 py-2 rounded-full font-medium transition-all ${
                      selectedNiches.includes(niche)
                        ? 'bg-orange-500 '
                        : 'border border-orange-500 text-orange-500'
                    }`}
                  >
                    {niche}
                  </button>
                ))}
              </div>
            </div>

            {/* Cities */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium ">Cities</h3> 
              <div className='h-px bg-black w-full' />
              <div className="flex flex-wrap gap-2">
                {cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => handleCityToggle(city)}
                    className={`px-4 py-2 rounded-full font-medium transition-all ${
                      selectedCities.includes(city)
                        ? 'bg-orange-500 '
                        : 'border border-orange-500 text-orange-500'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {/* Follower Range */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium ">Follower Range</h3> 
              <div className='h-px bg-black w-full' />
              <div className="px-2 py-4">
                <div className="flex gap-2 flex-wrap mb-4">
                  {FOLLOWER_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setFollowerRange(preset.range);
                        setFollowerInputs({ min: preset.range[0].toString(), max: preset.range[1].toString() });
                      }}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                        followerRange[0] === preset.range[0] && followerRange[1] === preset.range[1]
                          ? 'bg-orange-500 '
                          : 'border border-orange-500 text-orange-500'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-4 mb-4">
                  <div className="flex-1">
                    <p>Min</p>
                    <input
                      type="number"
                      value={followerInputs.min}
                      onChange={(e) => handleFollowerInputChange('min', e.target.value)}
                      onBlur={() => handleFollowerInputBlur('min')}
                      className="w-full px-3 py-2 border border-orange-500  rounded"
                      placeholder="Min followers"
                    />
                  </div>
                  <div className="flex-1">
                    <p>Max</p>
                    <input
                      type="number"
                      value={followerInputs.max}
                      onChange={(e) => handleFollowerInputChange('max', e.target.value)}
                      onBlur={() => handleFollowerInputBlur('max')}
                      className="w-full px-3 py-2 border border-orange-500  rounded"
                      placeholder="Max followers"
                    />
                  </div>
                </div>
                <Slider
                  range
                  min={1000}
                  max={10000000}
                  value={followerRange}
                  onChange={(value) => {
                    if (Array.isArray(value)) {
                      setFollowerRange([value[0], value[1]] as [number, number]);
                    }
                  }}
                  className="my-6"
                  trackStyle={[{ backgroundColor: '#F37321' }]}
                  handleStyle={[
                    { borderColor: '#F37321', backgroundColor: '#F37321' },
                    { borderColor: '#F37321', backgroundColor: '#F37321' }
                  ]}
                  railStyle={{ backgroundColor: '#4B5563' }}
                />
                <div className="flex justify-between text-sm mt-2">
                  <span>{formatFollowerCount(followerRange[0])}</span>
                  <span>{formatFollowerCount(followerRange[1])}</span>
                </div>
              </div>
            </div>

            {/* Type of Collaborator */}
            <div className="py-2 px-4 border border-black space-y-4">
              <h3 className="font-medium">Type of Collaborator</h3> 
              <div className='h-px bg-black w-full' />
              <div className="flex gap-2 flex-wrap">
                {COLLABORATOR_TYPES.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => handleCollaborationTypeChange(type.value)}
                    className={`px-4 py-2 rounded-full font-medium transition-all ${
                      collaborationType === type.value
                        ? 'bg-orange-500 text-white'
                        : 'border border-orange-500 text-orange-500'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
            <div className="flex gap-4">
              <button
                onClick={handleClearAll}
                className="text-orange-500 hover:text-orange-400 transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
            
            <button
              onClick={handleApplyFilters}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Show Profiles
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedFiltersPopup;