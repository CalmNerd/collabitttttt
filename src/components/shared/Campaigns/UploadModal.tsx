'use client'
import React, { useState, useEffect, useRef } from 'react';
import { useUpload } from '@/hooks/useUpload';
import { campaignApi } from '@/lib/api/campaigns';
import { Campaign } from '@/lib/types/campaign';
import { useUserStore } from '@/stores/userStore';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignTitle: string;
  description: string;
  paymentRange: {
    min: number;
    max: number;
  } | null;
  campaignId: string;
  campaignData: Campaign;
  onSuccess?: () => void;
}

interface FileWithPreview extends File {
  preview?: string;
}

const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  campaignTitle,
  campaignId,
  campaignData,
  onSuccess
}) => {
  const [file, setFile] = useState<FileWithPreview | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const { userData } = useUserStore();

  const { isUploading, uploadFile } = useUpload();

  // Handle click outside to close modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Clean up preview URL when component unmounts
  useEffect(() => {
    return () => {
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
    };
  }, [file]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const validateFile = (file: File): string | null => {
    if (!file.type.includes('pdf')) {
      return 'Only PDF files are allowed';
    }
    if (file.size > 20 * 1024 * 1024) { // 20MB in bytes
      return 'File size must be less than 20MB';
    }
    return null;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;

    const errorMessage = validateFile(droppedFile);
    if (errorMessage) {
      setError(errorMessage);
      return;
    }

    setError(null);
    setFile(droppedFile);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const errorMessage = validateFile(selectedFile);
    if (errorMessage) {
      setError(errorMessage);
      return;
    }

    setError(null);
    setFile(selectedFile);
  };

  const handleSubmit = async () => {
    if (!file) return;

    try {
      // First upload the file
      const uploadResult = await uploadFile(file);

      // Get the user's category from userStore
      const userCategory = userData?.influencer?.category;
      
      if (!userCategory) {
        throw new Error('User category not found. Please complete your profile first.');
      }
      
      // Find the matching influencer category ID
      let matchingCategoryId = null;
      
      if (campaignData?.influencerCategories && Array.isArray(campaignData.influencerCategories)) {
        const matchingCategory = campaignData.influencerCategories.find(
          (category) => category.type.toLowerCase() === userCategory.toLowerCase()
        );
        
        if (matchingCategory) {
          matchingCategoryId = matchingCategory.id;
        }
      }
      
      if (!matchingCategoryId) {
        throw new Error('No matching category found for your profile in this campaign');
      }

      console.log('Applying with category:', userCategory); // Debug log
      console.log('Matching category ID:', matchingCategoryId); // Debug log
      
      // Make the API call to join the campaign
      await campaignApi.joinCampaign(
        campaignId,
        matchingCategoryId,
        {
          resumeLink: uploadResult.url,
          portfolioLink: null
        }
      );
      
      // Show success modal
      setShowSuccess(true);
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
      
      // Close success modal and main modal after 2 seconds
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
      }, 3000);

    } catch (error: any) {
      console.error('Error:', error);
      setError(error.message || 'Failed to apply to campaign');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Main Modal */}
      <div className="fixed inset-0 bg-black/60 bg-opacity-50 z-[100] flex items-center justify-center p-4" onClick={onClose}>
        <div 
          ref={modalRef} 
          className="bg-white rounded-lg w-full max-w-2xl relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-[#F0F0F5]">
            <h2 className="text-xl font-semibold ">{campaignTitle}</h2>
            <button 
              onClick={onClose}
              className="text-[#515162] cursor-pointer hover:text-black relative z-[102]"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Description */}
            {/* <div>
              <h3 className="text-sm font-medium text-[#6B6B6B]  mb-2">Description</h3>
              <p className="text-sm text-[#2C3E42] ">{description}</p>
            </div> */}

            {/* Upload Area */}
            <div
              onDragEnter={handleDragEnter}
              onDragOver={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                border-2 border-dashed rounded-lg p-8
                flex flex-col items-center justify-center
                transition-colors duration-200 relative
                ${isDragging ? 'border-orange-500 bg-orange-500/10' : 'border-[#F0F0F5]'}
                ${error ? 'border-red-500 bg-red-50' : ''}
              `}
            >
              {file ? (
                <div className="flex flex-col items-center gap-4">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="48" 
                    height="48" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="#F37321" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                  </svg>
                  <p className="text-sm font-medium">{file.name}</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      setError(null);
                    }}
                    className="text-sm cursor-pointer text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="48" 
                    height="48" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke={error ? '#EF4444' : '#F37321'}
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  <p className={`mt-4 text-sm text-center ${error ? 'text-red-500' : ''}`}>
                    <span className="font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className={`mt-2 text-xs ${error ? 'text-red-500' : 'text-[#515162]'}`}>PDF (max. 20MB)</p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  />
                </>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-4 p-6 border-t border-[#F0F0F5]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="px-4 cursor-pointer py-2 text-sm font-medium text-[#515162] hover:text-black relative z-[102]"
            >
              Cancel
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleSubmit();
              }}
              disabled={!file || isUploading}
              className={`
                px-6 py-2 text-sm font-medium text-white rounded-md
                transition-all duration-200 relative z-[102]
                ${file && !isUploading
                  ? 'bg-gradient-to-l cursor-pointer from-[#F37321] via-[#2B3D41] to-[#263235] hover:opacity-90'
                  : 'bg-[#515162] opacity-50 cursor-not-allowed'
                }
              `}
            >
              {isUploading ? 'Uploading...' : 'Send CV'}
            </button>
          </div>

          {/* Show loading state during upload */}
          {isUploading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                <p className="mt-4 text-orange-500 font-medium">Uploading...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-[200] flex items-center justify-center p-4">
          <div 
            className="bg-white rounded-lg p-6 flex flex-col items-center max-w-md w-full transform transition-all duration-300 scale-100"
          >
            {/* Success Icon */}
            <div className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center mb-4">
              <svg 
                className="w-8 h-8 text-white" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            {/* Success Message */}
            <h3 className="text-xl font-semibold text-[#2C3E42] mb-2 ">
              Upload Successful!
            </h3>
            <p className="text-[#515162] text-center mb-4 ">
              Your CV has been successfully submitted for {campaignTitle}
            </p>

            {/* Progress Bar */}
            {/* <div className="w-full bg-[#F0F0F5] rounded-full h-1">
              <div 
                className="bg-[#279C9C] h-1 rounded-full transition-all duration-2000 animate-progress"
                style={{ width: '100%' }}
              ></div>
            </div> */}
          </div>
        </div>
      )}
    </>
  );
};

export default UploadModal;