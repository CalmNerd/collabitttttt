'use client'

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Upload as UploadIcon } from 'lucide-react';
import Image from 'next/image';
import { Campaign } from '@/lib/types/campaign';
import { useCreateCampaign } from '@/hooks/useCreateCampaign';
import { useUpload } from '@/hooks/useUpload';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MultipleSelector from '@/components/ui/multiselect';

interface EditCampaignDialogProps {
    campaign: Campaign;
    onSave: () => Promise<void>;
}

const EditCampaignDialog: React.FC<EditCampaignDialogProps> = ({ campaign, onSave }) => {
    const router = useRouter();
    const [name, setName] = useState(campaign?.name || '');
    const [description, setDescription] = useState(campaign?.description || '');
    const [niche, setNiche] = useState<{ value: string; label: string; }[]>(() => {
        const currentNiche = campaign?.niche || [];
        return currentNiche.map((n: string) => ({ value: n, label: n }));
    });
    const [banner, setBanner] = useState<File | null>(null);
    const [bannerPreview, setBannerPreview] = useState<string>('');
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState<string>('');
    const [validationErrors, setValidationErrors] = useState<{
        name?: string;
        description?: string;
        banner?: string;
        niche?: string;
    }>({});

    const { updateCampaign, isLoading } = useCreateCampaign();
    const { uploadFile, isUploading } = useUpload();

    // Reset form data when modal opens/closes or when campaign changes
    useEffect(() => {
        if (isOpen && campaign) {
            setName(campaign.name || '');
            setDescription(campaign.description || '');
            setNiche(
                (campaign.niche || []).map((n: string) => ({
                    value: n,
                    label: n
                }))
            );
            setBanner(null);
            setBannerPreview('');
            setError('');
            setValidationErrors({});
        }
    }, [isOpen, campaign]);

    // Live validation
    const validateName = (value: string): string => {
        if (value.length === 0) return 'Campaign name is required';
        if (value.length > 100) return 'Campaign name must be 100 characters or less';
        return '';
    };

    const validateDescription = (value: string): string => {
        if (value.length === 0) return 'Description is required';
        if (value.length < 200) return 'Description must be at least 200 characters';
        if (value.length > 300) return 'Description must be 300 characters or less';
        return '';
    };

    const validateNiche = (value: { value: string; label: string; }[]): string => {
        if (value.length === 0) return 'At least one niche must be selected';
        return '';
    };

    const validateImage = (file: File): string => {
        const maxSize = 5 * 1024 * 1024; // 5MB
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

        if (!allowedTypes.includes(file.type)) {
            return 'Please select a valid image file (JPEG, PNG, or WebP)';
        }
        if (file.size > maxSize) {
            return 'Image must be less than 5MB';
        }
        return '';
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setName(value);
        const error = validateName(value);
        setValidationErrors(prev => ({ ...prev, name: error }));
    };

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setDescription(value);
        const error = validateDescription(value);
        setValidationErrors(prev => ({ ...prev, description: error }));
    };

    const handleNicheChange = (value: { value: string; label: string; }[]) => {
        setNiche(value);
        const error = validateNiche(value);
        setValidationErrors(prev => ({ ...prev, niche: error }));
    };

    const handleImageChange = (file: File | null) => {
        if (!file) {
            setBanner(null);
            setBannerPreview('');
            setValidationErrors(prev => ({ ...prev, banner: '' }));
            return;
        }

        const error = validateImage(file);
        if (error) {
            setValidationErrors(prev => ({ ...prev, banner: error }));
            return;
        }

        setValidationErrors(prev => ({ ...prev, banner: '' }));
        setBanner(file);
        setBannerPreview(URL.createObjectURL(file));
    };

    const nicheOptions: { value: string; label: string; }[] = [
        'Fashion', 'Beauty', 'Lifestyle', 'Technology', 'Music',
        'Food', 'Travel', 'Fitness', 'Gaming', 'Education'
    ].map((n: string) => ({ value: n, label: n }));

    const hasValidationErrors = () => {
        return Object.values(validationErrors).some(error => error !== '');
    };

    const validateForm = () => {
        const errors = {
            name: validateName(name),
            description: validateDescription(description),
            niche: validateNiche(niche),
            banner: ''
        };

        if (banner) {
            errors.banner = validateImage(banner);
        }

        setValidationErrors(errors);
        return !Object.values(errors).some(error => error !== '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!campaign?.id) return;

        if (!validateForm()) {
            return;
        }

        try {
            setError('');

            const updateData: any = {
                name,
                description,
                niche: niche.map(n => n.value)
            };

            // Upload banner if provided
            if (banner) {
                try {
                    const bannerResponse = await uploadFile(banner);
                    updateData.banner = bannerResponse.url;
                } catch {
                    throw new Error('Failed to upload banner');
                }
            }

            await updateCampaign(campaign.id.toString(), updateData);
            setIsOpen(false);
            // Call onSave to refresh data
            await onSave();
            // Refresh the page
            router.refresh();
        } catch (error) {
            console.error('Failed to update campaign:', error);
            setError(error instanceof Error ? error.message : 'Failed to update campaign');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <button className="absolute z-20 px-4 py-0.5 text-sm border border-orange-500 text-orange-500 cursor-pointer top-4 left-4 bg-white hover:bg-gray-100 transition-colors">
                    Edit
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto bg-white border border-orange-200">
                <DialogHeader>
                    <DialogTitle className="text-orange-500 text-xl font-semibold">Edit Campaign</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    {/* Campaign Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-orange-500 font-medium">Campaign Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={handleNameChange}
                            placeholder="Enter campaign name"
                            disabled={isLoading || isUploading}
                            className={`focus:border-orange-500 focus:ring-orange-500 ${validationErrors.name ? 'border-red-500' : 'border-orange-200'}`}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.name && (
                                <span className="text-red-500">{validationErrors.name}</span>
                            )}
                            <span className={`ml-auto ${name.length > 100 ? 'text-red-500' : 'text-gray-500'}`}>
                                {name.length}/100
                            </span>
                        </div>
                    </div>

                    {/* Niche */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Niche</Label>
                        <MultipleSelector
                            value={niche}
                            onChange={handleNicheChange}
                            defaultOptions={nicheOptions}
                            options={nicheOptions}
                            placeholder="Select campaign niches"
                            disabled={isLoading || isUploading}
                            className={`border-orange-200 focus:border-orange-500 ${validationErrors.niche ? 'border-red-500' : ''}`}
                        />
                        {validationErrors.niche && (
                            <span className="text-red-500 text-xs">{validationErrors.niche}</span>
                        )}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-orange-500 font-medium">Description</Label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={handleDescriptionChange}
                            placeholder="Describe your campaign (200-300 characters)"
                            className={`w-full min-h-[100px] p-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed focus:border-orange-500 focus:ring-orange-500 ${validationErrors.description ? 'border-red-500' : 'border-orange-200'
                                }`}
                            disabled={isLoading || isUploading}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.description && (
                                <span className="text-red-500">{validationErrors.description}</span>
                            )}
                            <span className={`ml-auto ${description.length < 200 || description.length > 300 ? 'text-red-500' : 'text-gray-500'}`}>
                                {description.length}/300 (min: 200)
                            </span>
                        </div>
                    </div>

                    {/* Banner Image */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Banner Image</Label>
                        <div
                            className={`relative w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition-colors ${validationErrors.banner ? 'border-red-500' : 'border-orange-300'
                                } ${(isLoading || isUploading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => !(isLoading || isUploading) && document.getElementById('banner')?.click()}
                        >
                            {bannerPreview ? (
                                <Image
                                    src={bannerPreview}
                                    alt="Banner Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : campaign?.banner ? (
                                <Image
                                    src={campaign.banner}
                                    alt="Current Banner"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                                    {isUploading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mb-2"></div>
                                            <span className="text-sm text-orange-500 font-medium">Uploading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <UploadIcon className="w-8 h-8 mx-auto text-orange-500 mb-2" />
                                            <span className="text-sm text-orange-500 font-medium">Upload Banner Image</span>
                                            <span className="text-xs text-gray-500 mt-1">JPEG, PNG, WebP (Max 5MB)</span>
                                        </>
                                    )}
                                </div>
                            )}
                            <input
                                id="banner"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                                disabled={isLoading || isUploading}
                            />
                        </div>
                        {validationErrors.banner && (
                            <span className="text-red-500 text-xs">{validationErrors.banner}</span>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full cursor-pointer bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isLoading || isUploading || hasValidationErrors()}
                    >
                        {isUploading ? 'Uploading...' : isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default EditCampaignDialog; 