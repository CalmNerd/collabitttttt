import React, { useEffect, useState } from 'react';
import { useBrand } from '@/hooks/useBrand';
import { toast } from 'react-hot-toast';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { UploadIcon } from 'lucide-react';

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

    const { uploadFile, verifyBrand, isLoading, uploadProgress, reset } = useBrand();
    const { completeOnboarding } = useOnboarding();
    const { user } = useAuthStore();
    const router = useRouter();
    const role = user?.role;

    const resetForm = () => {
        setBrandName('');
        setWebURL('');
        setDescription('');
        setDocument1(null);
        setDocument2(null);
        setBrandLogo(null);
        setBrandBanner(null);
        
        // Clean up existing preview URLs before resetting them
        if (logoPreview) URL.revokeObjectURL(logoPreview);
        if (bannerPreview) URL.revokeObjectURL(bannerPreview);
        setLogoPreview(null);
        setBannerPreview(null);

        // Reset upload progress
        reset();
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'doc1' | 'doc2' | 'logo' | 'banner') => {
        const file = e.target.files?.[0];
        if (file) {
            switch (type) {
                case 'doc1':
                    setDocument1(file);
                    break;
                case 'doc2':
                    setDocument2(file);
                    break;
                case 'logo':
                    setBrandLogo(file);
                    const logoUrl = URL.createObjectURL(file);
                    setLogoPreview(logoUrl);
                    break;
                case 'banner':
                    setBrandBanner(file);
                    const bannerUrl = URL.createObjectURL(file);
                    setBannerPreview(bannerUrl);
                    break;
            }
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

        if (!brandName || !webURL || !description || !document1 || !document2 || !brandLogo || !brandBanner) {
            toast.error('Please fill in all fields and upload all required documents');
            return;
        }

        try {
            // Format URL if needed
            let formattedURL = webURL;
            if (!webURL.startsWith('http://') && !webURL.startsWith('https://')) {
                formattedURL = `https://${webURL}`;
            }

            // Upload all files
            const [doc1Url, doc2Url, logoUrl, bannerUrl] = await Promise.all([
                uploadFile(document1, 'doc1'),
                uploadFile(document2, 'doc2'),
                uploadFile(brandLogo, 'logo'),
                uploadFile(brandBanner, 'banner')
            ]);

            // Verify brand
            await verifyBrand({
                name: brandName,
                description,
                website: formattedURL,
                document1: doc1Url,
                document2: doc2Url,
                brandLogo: logoUrl,
                brandBanner: bannerUrl
            });

            // Complete onboarding
            await completeOnboarding();
            
            toast.success('Request submitted, application under review');
            resetForm();
            router.push(`/${role}`);
            router.refresh();
            onClose();
        } catch (error) {
            if (error instanceof Error) {
                toast.error(error.message);
            } else {
                toast.error('An error occurred during verification');
            }
            resetForm();
        }
    };

    return (
        <div>
            <h2 className="text-4xl font-medium text-[#515162] font-big-shoulder mb-8 mt-4 w-full text-center">VERIFY YOUR BRAND</h2>

            <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1 h-[50vh] overflow-y-auto">
                    <h3 className="text-xl font-medium mb-4">Brand Details</h3>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-sm text-gray-600">Brand Name</label>
                                <input
                                    type="text"
                                    value={brandName}
                                    onChange={(e) => setBrandName(e.target.value)}
                                    placeholder="Enter your brand name"
                                    className="w-full border border-gray-300 p-2 focus:outline-none focus:border-gray-400"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm text-gray-600">Web URL</label>
                                <input
                                    type="text"
                                    value={webURL}
                                    onChange={(e) => setWebURL(e.target.value)}
                                    placeholder="www.brandname.com"
                                    className="w-full border border-gray-300 p-2 focus:outline-none focus:border-gray-400"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm text-gray-600">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Enter your brand description"
                                    className="w-full border border-gray-300 p-2 focus:outline-none focus:border-gray-400"
                                    rows={4}
                                    required
                                />
                            </div>

                            <div className="space-y-4 mt-4">
                                <h3 className="text-base font-medium">Upload Files</h3>

                                {/* Brand Logo */}
                                <div className="space-y-1">
                                    <p className="text-sm">Brand Logo</p>
                                    <div
                                        onClick={() => document.getElementById('brandLogo')?.click()}
                                        className={`relative w-24 h-24 border-2 border-dashed border-[#F37321] rounded-lg cursor-pointer hover:bg-[#F3732110] transition-colors flex items-center justify-center overflow-hidden ${logoPreview ? 'border-solid' : ''}`}
                                        style={{
                                            background: uploadProgress.logo ? `linear-gradient(to bottom, #F3732110 ${uploadProgress.logo}%, transparent ${uploadProgress.logo}%)` : undefined
                                        }}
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
                                        {uploadProgress.logo > 0 && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center">
                                                {uploadProgress.logo}%
                                            </div>
                                        )}
                                        <input
                                            id="brandLogo"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => handleFileUpload(e, 'logo')}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Brand Banner */}
                                <div className="space-y-1">
                                    <p className="text-sm">Brand Banner</p>
                                    <div
                                        onClick={() => document.getElementById('brandBanner')?.click()}
                                        className={`relative w-full h-32 border-2 border-dashed border-[#F37321] rounded-lg cursor-pointer hover:bg-[#F3732110] transition-colors flex items-center justify-center overflow-hidden ${bannerPreview ? 'border-solid' : ''}`}
                                        style={{
                                            background: uploadProgress.banner ? `linear-gradient(to bottom, #F3732110 ${uploadProgress.banner}%, transparent ${uploadProgress.banner}%)` : undefined
                                        }}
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
                                        {uploadProgress.banner > 0 && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center">
                                                {uploadProgress.banner}%
                                            </div>
                                        )}
                                        <input
                                            id="brandBanner"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => handleFileUpload(e, 'banner')}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Document 1 */}
                                <div className="space-y-1">
                                    <p className="text-sm">Document 1</p>
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => document.getElementById('doc1')?.click()}
                                            className="w-full border border-[#F37321] text-[#F37321] py-3 flex items-center justify-center gap-2 hover:bg-[#F37321] cursor-pointer transition-colors"
                                            style={{
                                                background: uploadProgress.doc1 ? `linear-gradient(to right, #F3732110 ${uploadProgress.doc1}%, transparent ${uploadProgress.doc1}%)` : 'transparent'
                                            }}
                                        >
                                            <UploadIcon className="w-4 h-4 text-[#F37321]" />
                                            {uploadProgress.doc1 ? `Uploading... ${uploadProgress.doc1}%` : document1 ? document1.name : 'Upload Document 1'}
                                        </button>
                                        <input
                                            id="doc1"
                                            type="file"
                                            className="hidden"
                                            onChange={(e) => handleFileUpload(e, 'doc1')}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Document 2 */}
                                <div className="space-y-1">
                                    <p className="text-sm">Document 2</p>
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => document.getElementById('doc2')?.click()}
                                            className="w-full border border-[#F37321] text-[#F37321] py-3 flex items-center justify-center gap-2 hover:bg-[#F37321] cursor-pointer transition-colors"
                                            style={{
                                                background: uploadProgress.doc2 ? `linear-gradient(to right, #F3732110 ${uploadProgress.doc2}%, transparent ${uploadProgress.doc2}%)` : 'transparent'
                                            }}
                                        >
                                            <UploadIcon className="w-4 h-4 text-[#F37321]" />
                                            {uploadProgress.doc2 ? `Uploading... ${uploadProgress.doc2}%` : document2 ? document2.name : 'Upload Document 2'}
                                        </button>
                                        <input
                                            id="doc2"
                                            type="file"
                                            className="hidden"
                                            onChange={(e) => handleFileUpload(e, 'doc2')}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 bg-[#2C3E42] text-white py-3 mt-4 hover:bg-[#1a2528] transition-colors disabled:bg-gray-400"
                                >
                                    {isLoading ? "Processing..." : "Submit Verification"}
                                </button>
                                <button
                                    type="button"
                                    onClick={()=>{
                                        resetForm();
                                        // onRestart();
                                    }}
                                    className="flex-1 border border-[#2C3E42] text-[#2C3E42] py-3 mt-4 hover:bg-[#2C3E42] hover:text-white transition-colors"
                                >
                                    Restart Verification
                                </button>
                            </div>
                        </div>
                    </form>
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