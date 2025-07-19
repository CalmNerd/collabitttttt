import React, { useEffect, useState } from "react";
import { Pencil } from 'lucide-react';
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Influencer } from "@/types/influencer";
import { useInfluencerStore } from "@/stores/influencer";
import MultipleSelector from "@/components/ui/multiselect";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useUpload } from "@/hooks/useUpload";
import { Upload as UploadIcon } from 'lucide-react';

interface EditProfileDialogProps {
    influencerData: Influencer | null;
    onSave: () => void;
}

export const EditProfileDialog: React.FC<EditProfileDialogProps> = ({ influencerData, onSave }) => {
    const router = useRouter();
    const [fullName, setFullName] = useState(influencerData?.fullName || '');
    const [bio, setBio] = useState(influencerData?.bio || '');
    const [niche, setNiche] = useState<{ value: string; label: string; }[]>(() => {
        const currentNiche = influencerData?.niche || [];
        return currentNiche.map((n: string) => ({ value: n, label: n }));
    });
    const [profilePicture, setProfilePicture] = useState<File | null>(null);
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [profilePicturePreview, setProfilePicturePreview] = useState<string>('');
    const [coverImagePreview, setCoverImagePreview] = useState<string>('');
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>('');
    const [validationErrors, setValidationErrors] = useState<{
        fullName?: string;
        bio?: string;
        profilePicture?: string;
        coverImage?: string;
    }>({});

    const { updateInfluencer } = useInfluencerStore();
    const { uploadFile } = useUpload();

    // Reset form data when modal opens/closes or when influencerData changes
    useEffect(() => {
        if (isOpen && influencerData) {
            setFullName(influencerData.fullName || '');
            setBio(influencerData.bio || '');
            setNiche(
                (influencerData.niche || []).map((n: string) => ({
                    value: n,
                    label: n
                }))
            );
            setProfilePicture(null);
            setCoverImage(null);
            setProfilePicturePreview('');
            setCoverImagePreview('');
            setError('');
            setValidationErrors({});
        }
    }, [isOpen, influencerData]);

    // Live validation
    const validateFullName = (value: string): string => {
        if (value.length === 0) return 'Full name is required';
        if (value.length > 70) return 'Full name must be 70 characters or less';
        return '';
    };

    const validateBio = (value: string): string => {
        if (value.length === 0) return 'Bio is required';
        if (value.length < 50) return 'Bio must be at least 50 characters';
        if (value.length > 150) return 'Bio must be 150 characters or less';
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

    const handleFullNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFullName(value);
        const error = validateFullName(value);
        setValidationErrors(prev => ({ ...prev, fullName: error }));
    };

    const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setBio(value);
        const error = validateBio(value);
        setValidationErrors(prev => ({ ...prev, bio: error }));
    };

    const handleImageChange = (file: File | null, type: 'profilePicture' | 'coverImage') => {
        if (!file) {
            if (type === 'profilePicture') {
                setProfilePicture(null);
                setProfilePicturePreview('');
                setValidationErrors(prev => ({ ...prev, profilePicture: '' }));
            } else {
                setCoverImage(null);
                setCoverImagePreview('');
                setValidationErrors(prev => ({ ...prev, coverImage: '' }));
            }
            return;
        }

        const error = validateImage(file);
        if (error) {
            setValidationErrors(prev => ({ ...prev, [type]: error }));
            return;
        }

        setValidationErrors(prev => ({ ...prev, [type]: '' }));

        if (type === 'profilePicture') {
            setProfilePicture(file);
            setProfilePicturePreview(URL.createObjectURL(file));
        } else {
            setCoverImage(file);
            setCoverImagePreview(URL.createObjectURL(file));
        }
    };

    const nicheOptions: { value: string; label: string; }[] = [
        'Fashion', 'Beauty', 'Lifestyle', 'Technology',
        'Food', 'Travel', 'Fitness', 'Gaming', 'Education'
    ].map((n: string) => ({ value: n, label: n }));

    const hasValidationErrors = () => {
        return Object.values(validationErrors).some(error => error !== '');
    };

    const validateForm = () => {
        const errors = {
            fullName: validateFullName(fullName),
            bio: validateBio(bio),
            profilePicture: '',
            coverImage: ''
        };

        if (profilePicture) {
            errors.profilePicture = validateImage(profilePicture);
        }
        if (coverImage) {
            errors.coverImage = validateImage(coverImage);
        }

        setValidationErrors(errors);
        return !Object.values(errors).some(error => error !== '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!influencerData?.influencerId) return;

        if (!validateForm()) {
            return;
        }

        try {
            setIsLoading(true);
            setError('');

            const updateData: any = {
                fullName,
                bio,
                niche: niche.map(n => n.value)
            };

            // Upload images if provided
            if (profilePicture) {
                try {
                    const profilePictureResponse = await uploadFile(profilePicture);
                    updateData.profilePicture = profilePictureResponse.url;
                } catch {
                    throw new Error('Failed to upload profile picture');
                }
            }

            if (coverImage) {
                try {
                    const coverImageResponse = await uploadFile(coverImage);
                    updateData.coverImage = coverImageResponse.url;
                } catch {
                    throw new Error('Failed to upload cover image');
                }
            }

            await updateInfluencer(influencerData.influencerId, updateData);
            setIsOpen(false);
            // Call onSave to refresh data
            onSave();
            // Refresh the page
            router.refresh();
        } catch (error) {
            console.error('Failed to update profile:', error);
            setError(error instanceof Error ? error.message : 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <button className="absolute cursor-pointer top-4 right-4 p-2 rounded-full bg-white hover:bg-gray-100 transition-colors">
                    <Pencil className="w-4 h-4 text-orange-500" />
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto bg-white border border-orange-200">
                <DialogHeader>
                    <DialogTitle className="text-orange-500 text-xl font-semibold">Edit Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    {/* Full Name */}
                    <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-orange-500 font-medium">Full Name</Label>
                        <Input
                            id="fullName"
                            value={fullName}
                            onChange={handleFullNameChange}
                            placeholder="Enter your full name"
                            disabled={isLoading}
                            className={`focus:border-orange-500 focus:ring-orange-500 ${validationErrors.fullName ? 'border-red-500' : 'border-orange-200'}`}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.fullName && (
                                <span className="text-red-500">{validationErrors.fullName}</span>
                            )}
                            <span className={`ml-auto ${fullName.length > 70 ? 'text-red-500' : 'text-gray-500'}`}>
                                {fullName.length}/70
                            </span>
                        </div>
                    </div>

                    {/* Niche */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Niche</Label>
                        <MultipleSelector
                            value={niche}
                            onChange={setNiche}
                            defaultOptions={nicheOptions}
                            options={nicheOptions}
                            placeholder="Select your niches"
                            disabled={isLoading}
                            className="border-orange-200 focus:border-orange-500"
                        />
                    </div>

                    {/* Bio */}
                    <div className="space-y-2">
                        <Label htmlFor="bio" className="text-orange-500 font-medium">Bio</Label>
                        <textarea
                            id="bio"
                            value={bio}
                            onChange={handleBioChange}
                            placeholder="Tell us about yourself (50-150 characters)"
                            className={`w-full min-h-[100px] p-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed focus:border-orange-500 focus:ring-orange-500 ${validationErrors.bio ? 'border-red-500' : 'border-orange-200'
                                }`}
                            disabled={isLoading}
                        />
                        <div className="flex justify-between text-xs">
                            {validationErrors.bio && (
                                <span className="text-red-500">{validationErrors.bio}</span>
                            )}
                            <span className={`ml-auto ${bio.length < 50 || bio.length > 150 ? 'text-red-500' : 'text-gray-500'}`}>
                                {bio.length}/150 (min: 50)
                            </span>
                        </div>
                    </div>

                    {/* Profile Picture */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Profile Picture</Label>
                        <div
                            className={`relative w-32 h-32 mx-auto border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition-colors ${validationErrors.profilePicture ? 'border-red-500' : 'border-orange-300'
                                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => !isLoading && document.getElementById('profilePicture')?.click()}
                        >
                            {profilePicturePreview ? (
                                <Image
                                    src={profilePicturePreview}
                                    alt="Profile Picture Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : influencerData?.profilePicture ? (
                                <Image
                                    src={influencerData.profilePicture}
                                    alt="Current Profile Picture"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-2">
                                    <UploadIcon className="w-6 h-6 mx-auto text-orange-500 mb-1" />
                                    <span className="text-xs text-orange-500 font-medium">Upload Picture</span>
                                    <span className="text-xs text-gray-500 mt-1">Max 5MB</span>
                                </div>
                            )}
                            <input
                                id="profilePicture"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e.target.files?.[0] || null, 'profilePicture')}
                                disabled={isLoading}
                            />
                        </div>
                        {validationErrors.profilePicture && (
                            <span className="text-red-500 text-xs">{validationErrors.profilePicture}</span>
                        )}
                    </div>

                    {/* Cover Image */}
                    <div className="space-y-2">
                        <Label className="text-orange-500 font-medium">Cover Image</Label>
                        <div
                            className={`relative w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition-colors ${validationErrors.coverImage ? 'border-red-500' : 'border-orange-300'
                                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => !isLoading && document.getElementById('coverImage')?.click()}
                        >
                            {coverImagePreview ? (
                                <Image
                                    src={coverImagePreview}
                                    alt="Cover Image Preview"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : influencerData?.coverImage ? (
                                <Image
                                    src={influencerData.coverImage}
                                    alt="Current Cover Image"
                                    fill
                                    className="object-cover rounded-lg"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                                    <UploadIcon className="w-8 h-8 mx-auto text-orange-500 mb-2" />
                                    <span className="text-sm text-orange-500 font-medium">Upload Cover Image</span>
                                    <span className="text-xs text-gray-500 mt-1">JPEG, PNG, WebP (Max 5MB)</span>
                                </div>
                            )}
                            <input
                                id="coverImage"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => handleImageChange(e.target.files?.[0] || null, 'coverImage')}
                                disabled={isLoading}
                            />
                        </div>
                        {validationErrors.coverImage && (
                            <span className="text-red-500 text-xs">{validationErrors.coverImage}</span>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isLoading || hasValidationErrors()}
                    >
                        {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};