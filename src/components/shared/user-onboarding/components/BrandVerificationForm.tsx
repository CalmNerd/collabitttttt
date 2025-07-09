import React, { useEffect, useState } from 'react';
import { useBrand } from '@/hooks/useBrand';
import { toast } from 'react-hot-toast';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { UploadIcon, AlertCircle } from 'lucide-react';
import { z } from 'zod';
import { useUserStore } from '@/stores/userStore';
import { AxiosError } from 'axios';
import { useUser } from '@/hooks/useUser';

// Zod validation schema
const brandVerificationSchema = z.object({
    brandName: z.string().min(1, 'Brand name is required').max(100, 'Brand name must be less than 100 characters'),
    webURL: z.string().min(1, 'Website URL is required').url('Please enter a valid URL'),
    description: z.string()
        .min(50, 'Description must be at least 50 characters')
        .max(150, 'Description must be less than 150 characters'),
    document1: z.instanceof(File, { message: 'Document 1 is required' }),
    document2: z.instanceof(File, { message: 'Document 2 is required' }).optional(),
    brandLogo: z.instanceof(File, { message: 'Brand logo is required' }),
    brandBanner: z.instanceof(File, { message: 'Brand banner is required' })
});

type ValidationErrors = Partial<Record<keyof z.infer<typeof brandVerificationSchema>, string>>;

interface BrandVerificationFormProps {
    onClose: () => void;
    onRestart?: () => void;
}

export const BrandVerificationForm: React.FC<BrandVerificationFormProps> = ({ onClose }) => {
    const [brandName, setBrandName] = useState('');
    const [webURL, setWebURL] = useState('');
    const [description, setDescription] = useState('');
    const [document1, setDocument1] = useState<File | null>(null);
    const [document2, setDocument2] = useState<File | null>(null);
    const [brandLogo, setBrandLogo] = useState<File | null>(null);
    const [brandBanner, setBrandBanner] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [bannerPreview, setBannerPreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const { userData } = useUserStore();

    // Validation states
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const { uploadFile, verifyBrand } = useBrand();
    const { completeOnboarding } = useOnboarding();
    const { fetchUserData } = useUser();
    const { user } = useAuthStore();
    const router = useRouter();
    const role = user?.role;

    // Real-time validation function
    const validateField = (field: string, value: any) => {
        try {
            const fieldSchema = brandVerificationSchema.shape[field as keyof typeof brandVerificationSchema.shape];
            fieldSchema.parse(value);
            setErrors(prev => ({ ...prev, [field]: undefined }));
            return true;
        } catch (error) {
            if (error instanceof z.ZodError) {
                setErrors(prev => ({ ...prev, [field]: error.errors[0].message }));
                return false;
            }
            return false;
        }
    };

    // Validate URL format
    const formatAndValidateURL = (url: string) => {
        if (!url) return '';

        let formattedURL = url.trim();
        if (!formattedURL.startsWith('http://') && !formattedURL.startsWith('https://')) {
            formattedURL = `https://${formattedURL}`;
        }

        try {
            new URL(formattedURL);
            return formattedURL;
        } catch {
            return url; // Return original if invalid
        }
    };

    // Validate file types
    const validateFileType = (file: File, type: 'image' | 'document') => {
        const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        const documentTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];

        if (type === 'image') {
            return imageTypes.includes(file.type);
        } else {
            return documentTypes.includes(file.type);
        }
    };

    // Handle field blur for validation
    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));

        let value: any;
        switch (field) {
            case 'brandName':
                value = brandName;
                break;
            case 'webURL':
                value = formatAndValidateURL(webURL);
                break;
            case 'description':
                value = description;
                break;
            case 'document1':
                value = document1;
                break;
            case 'document2':
                value = document2;
                break;
            case 'brandLogo':
                value = brandLogo;
                break;
            case 'brandBanner':
                value = brandBanner;
                break;
            default:
                return;
        }

        validateField(field, value);
    };

    // Handle input changes with live validation
    const handleInputChange = (field: string, value: string) => {
        switch (field) {
            case 'brandName':
                setBrandName(value);
                if (touched.brandName) validateField('brandName', value);
                break;
            case 'webURL':
                setWebURL(value);
                if (touched.webURL) {
                    const formattedURL = formatAndValidateURL(value);
                    validateField('webURL', formattedURL);
                }
                break;
            case 'description':
                setDescription(value);
                if (touched.description) validateField('description', value);
                break;
        }
    };

    const resetForm = () => {
        setBrandName('');
        setWebURL('');
        setDescription('');
        setDocument1(null);
        setDocument2(null);
        setBrandLogo(null);
        setBrandBanner(null);
        setErrors({});
        setTouched({});
        setSubmitError(null);

        // Clean up existing preview URLs before resetting them
        if (logoPreview) URL.revokeObjectURL(logoPreview);
        if (bannerPreview) URL.revokeObjectURL(bannerPreview);
        setLogoPreview(null);
        setBannerPreview(null);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'doc1' | 'doc2' | 'logo' | 'banner') => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const isImageFile = type === 'logo' || type === 'banner';
        const isValidFileType = validateFileType(file, isImageFile ? 'image' : 'document');

        if (!isValidFileType) {
            const fileTypeError = isImageFile
                ? 'Please upload a valid image file (JPEG, PNG, GIF, WebP)'
                : 'Please upload a valid document file (PDF, DOC, DOCX, TXT)';

            toast.error(fileTypeError);
            return;
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            toast.error('File size must be less than 10MB');
            return;
        }

        switch (type) {
            case 'doc1':
                setDocument1(file);
                setTouched(prev => ({ ...prev, document1: true }));
                validateField('document1', file);
                break;
            case 'doc2':
                setDocument2(file);
                setTouched(prev => ({ ...prev, document2: true }));
                validateField('document2', file);
                break;
            case 'logo':
                setBrandLogo(file);
                const logoUrl = URL.createObjectURL(file);
                setLogoPreview(logoUrl);
                setTouched(prev => ({ ...prev, brandLogo: true }));
                validateField('brandLogo', file);
                break;
            case 'banner':
                setBrandBanner(file);
                const bannerUrl = URL.createObjectURL(file);
                setBannerPreview(bannerUrl);
                setTouched(prev => ({ ...prev, brandBanner: true }));
                validateField('brandBanner', file);
                break;
        }
    };

    // Cleanup preview URLs when component unmounts
    useEffect(() => {
        return () => {
            if (logoPreview) URL.revokeObjectURL(logoPreview);
            if (bannerPreview) URL.revokeObjectURL(bannerPreview);
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        // Mark all fields as touched for validation
        const allFields = ['brandName', 'webURL', 'description', 'document1', 'brandLogo', 'brandBanner'];
        setTouched(prev => allFields.reduce((acc, field) => ({ ...acc, [field]: true }), prev));

        // Validate all fields
        const formData = {
            brandName,
            webURL: formatAndValidateURL(webURL),
            description,
            document1,
            document2,
            brandLogo,
            brandBanner
        };

        try {
            brandVerificationSchema.parse(formData);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const validationErrors: ValidationErrors = {};
                error.errors.forEach(err => {
                    if (err.path[0]) {
                        validationErrors[err.path[0] as keyof ValidationErrors] = err.message;
                    }
                });
                setErrors(validationErrors);
                setSubmitError('Please fix the validation errors before submitting');
                return;
            }
        }

        setIsSubmitting(true);

        try {
            // Upload all files
            const uploadPromises = [
                uploadFile(document1!, 'doc1'),
                uploadFile(brandLogo!, 'logo'),
                uploadFile(brandBanner!, 'banner')
            ];

            // Add document2 upload if it exists
            if (document2) {
                uploadPromises.push(uploadFile(document2, 'doc2'));
            }

            const uploadResults = await Promise.all(uploadPromises);
            const [doc1Url, logoUrl, bannerUrl, doc2Url] = uploadResults;

            // Verify brand
            await verifyBrand({
                name: brandName,
                description,
                website: formData.webURL,
                document1: doc1Url,
                document2: doc2Url || null,
                brandLogo: logoUrl,
                brandBanner: bannerUrl
            });

            // Complete onboarding
            await completeOnboarding();

            toast.success('Request submitted, application under review');
            resetForm();
            router.push(`/${role}`);
            await fetchUserData();
            router.refresh();
            onClose();
        } catch (error) {
            if (error instanceof AxiosError) {
                setSubmitError(error.response?.data.message);
            } else {
                setSubmitError('An error occurred during verification');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Check if form is valid
    const isFormValid = () => {
        const hasRequiredFields = brandName && webURL && description && document1 && brandLogo && brandBanner;
        const hasNoErrors = Object.values(errors).every(error => !error);
        return hasRequiredFields && hasNoErrors;
    };

    // Error component
    const ErrorMessage = ({ error }: { error?: string }) => {
        if (!error) return null;
        return (
            <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                <AlertCircle className="w-3 h-3" />
                <span>{error}</span>
            </div>
        );
    };

    return (
        <div>
            <h2 className="text-4xl font-medium text-[#515162] font-big-shoulder mb-8 mt-4 w-full text-center">VERIFY YOUR BRAND</h2>

            <div className="relative flex flex-col lg:flex-row gap-8">
                <div className="relative flex-1 h-[50vh] overflow-y-auto">
                    {userData?.brand?.status === 'pending' ? (
                        <div className='absolute inset-0 h-full w-full z-10' >
                            <div className='flex flex-col items-center justify-center h-full my-auto'>
                                <h3 className='text-xl font-medium mb-4 text-center'>Brand Verification Pending</h3>
                                <p className='text-sm text-gray-600 text-center'>Your brand verification is pending. Please wait for it to be approved.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-xl font-medium mb-4">Brand Details</h3>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="space-y-5">
                                    {/* Brand Name */}
                                    <div className="space-y-1">
                                        <label className="text-sm text-gray-600">Brand Name *</label>
                                        <input
                                            type="text"
                                            value={brandName}
                                            onChange={(e) => handleInputChange('brandName', e.target.value)}
                                            onBlur={() => handleBlur('brandName')}
                                            placeholder="Enter your brand name"
                                            className={`w-full border p-2 focus:outline-none focus:border-gray-400 ${errors.brandName ? 'border-red-500' : 'border-gray-300'}`}
                                            disabled={isSubmitting}
                                        />
                                        <ErrorMessage error={errors.brandName} />
                                    </div>

                                    {/* Web URL */}
                                    <div className="space-y-1">
                                        <label className="text-sm text-gray-600">Web URL *</label>
                                        <input
                                            type="text"
                                            value={webURL}
                                            onChange={(e) => handleInputChange('webURL', e.target.value)}
                                            onBlur={() => handleBlur('webURL')}
                                            placeholder="www.brandname.com"
                                            className={`w-full border p-2 focus:outline-none focus:border-gray-400 ${errors.webURL ? 'border-red-500' : 'border-gray-300'}`}
                                            disabled={isSubmitting}
                                        />
                                        <ErrorMessage error={errors.webURL} />
                                    </div>

                                    {/* Description */}
                                    <div className="space-y-1">
                                        <label className="text-sm text-gray-600">
                                            Description * ({description.length}/150)
                                        </label>
                                        <textarea
                                            value={description}
                                            onChange={(e) => handleInputChange('description', e.target.value)}
                                            onBlur={() => handleBlur('description')}
                                            placeholder="Enter your brand description (50-150 characters)"
                                            className={`w-full border p-2 focus:outline-none focus:border-gray-400 ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
                                            rows={4}
                                            maxLength={150}
                                            disabled={isSubmitting}
                                        />
                                        <ErrorMessage error={errors.description} />
                                    </div>

                                    <div className="space-y-4 mt-4">
                                        <h3 className="text-base font-medium">Upload Files</h3>

                                        {/* Brand Logo */}
                                        <div className="space-y-1">
                                            <p className="text-sm">Brand Logo *</p>
                                            <div
                                                onClick={() => !isSubmitting && document.getElementById('brandLogo')?.click()}
                                                className={`relative w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer hover:bg-[#F3732110] transition-colors flex items-center justify-center overflow-hidden ${logoPreview ? 'border-solid' : ''} ${errors.brandLogo ? 'border-red-500' : 'border-[#F37321]'}`}
                                                style={isSubmitting ? { pointerEvents: 'none', opacity: 0.6 } : {}}
                                            >
                                                {logoPreview ? (
                                                    <Image
                                                        src={logoPreview}
                                                        alt="Brand Logo Preview"
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="text-center p-2">
                                                        <UploadIcon className="w-4 h-4 mx-auto text-[#F37321]" />
                                                        <span className="text-xs text-[#F37321] mt-1">Upload Logo</span>
                                                    </div>
                                                )}
                                                <input
                                                    id="brandLogo"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => handleFileUpload(e, 'logo')}
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <ErrorMessage error={errors.brandLogo} />
                                        </div>

                                        {/* Brand Banner */}
                                        <div className="space-y-1">
                                            <p className="text-sm">Brand Banner *</p>
                                            <div
                                                onClick={() => !isSubmitting && document.getElementById('brandBanner')?.click()}
                                                className={`relative w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-[#F3732110] transition-colors flex items-center justify-center overflow-hidden ${bannerPreview ? 'border-solid' : ''} ${errors.brandBanner ? 'border-red-500' : 'border-[#F37321]'}`}
                                                style={isSubmitting ? { pointerEvents: 'none', opacity: 0.6 } : {}}
                                            >
                                                {bannerPreview ? (
                                                    <Image
                                                        src={bannerPreview}
                                                        alt="Brand Banner Preview"
                                                        fill
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="text-center p-2">
                                                        <UploadIcon className="w-8 h-8 mx-auto text-[#F37321]" />
                                                        <span className="text-xs text-[#F37321] mt-1">Upload Banner</span>
                                                    </div>
                                                )}
                                                <input
                                                    id="brandBanner"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => handleFileUpload(e, 'banner')}
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <ErrorMessage error={errors.brandBanner} />
                                        </div>

                                        {/* Document 1 */}
                                        <div className="space-y-1">
                                            <p className="text-sm">Document 1 *</p>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => !isSubmitting && document.getElementById('doc1')?.click()}
                                                    className={`w-full border py-3 flex items-center justify-center gap-2 hover:bg-[#F3732110] cursor-pointer transition-colors ${errors.document1 ? 'border-red-500 text-red-500' : 'border-[#F37321] text-[#F37321]'}`}
                                                    disabled={isSubmitting}
                                                >
                                                    <UploadIcon className="w-4 h-4" />
                                                    {document1 ? document1.name : 'Upload Document 1'}
                                                </button>
                                                <input
                                                    id="doc1"
                                                    type="file"
                                                    accept=".pdf,.doc,.docx,.txt"
                                                    className="hidden"
                                                    onChange={(e) => handleFileUpload(e, 'doc1')}
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <ErrorMessage error={errors.document1} />
                                        </div>

                                        {/* Document 2 */}
                                        <div className="space-y-1">
                                            <p className="text-sm">Document 2 *</p>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => !isSubmitting && document.getElementById('doc2')?.click()}
                                                    className="w-full border border-[#F37321] text-[#F37321] py-3 flex items-center justify-center gap-2 hover:bg-[#F3732110] cursor-pointer transition-colors"
                                                    disabled={isSubmitting}
                                                >
                                                    <UploadIcon className="w-4 h-4 text-[#F37321]" />
                                                    {document2 ? document2.name : 'Upload Document 2'}
                                                </button>
                                                <input
                                                    id="doc2"
                                                    type="file"
                                                    accept=".pdf,.doc,.docx,.txt"
                                                    className="hidden"
                                                    onChange={(e) => handleFileUpload(e, 'doc2')}
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {submitError && (
                                        <div className="text-red-600 text-sm">
                                            {submitError}
                                        </div>
                                    )}

                                    <div className="flex gap-4">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting || !isFormValid()}
                                            className="flex-1 bg-[#2C3E42] text-white py-3 mt-4 hover:bg-[#1a2528] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                        >
                                            {isSubmitting ? "Submitting..." : "Submit Verification"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="flex-1 border border-[#2C3E42] text-[#2C3E42] py-3 mt-4 hover:bg-[#2C3E42] hover:text-white transition-colors"
                                            disabled={isSubmitting}
                                        >
                                            Restart Verification
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </>
                    )}
                </div>

                <div className="flex-1 hidden lg:block">
                    <div className="relative h-full">
                        <Image
                            src="/verify.webp"
                            alt="Verification"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};