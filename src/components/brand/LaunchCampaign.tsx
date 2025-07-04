"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from 'next/navigation';
import { Plus } from "lucide-react";
import MultipleSelector from "../ui/multiselect";
import { useCreateCampaign } from "@/hooks/useCreateCampaign";
import { toast } from "react-hot-toast";
import InfluencerFormCard, { Requirement } from "./InfluencerForm";
import { campaignSchema } from "@/lib/utils/validators";

// Types
interface Campaign {
    id?: string;
    title: string;
    description: string;
    start: string;
    end: string;
    type: 'Paid' | 'Barter' | 'Both';
    requirements: Requirement[];
    niches: string[];
}

// Form Errors Type
interface InfluencerFormErrors {
    type?: string;
    noOfInfluencers?: string;
    minimumPayment?: string;
    maximumPayment?: string;
    negotiablePayment?: string;
}

interface FormErrors {
    name?: string;
    description?: string;
    start?: string;
    end?: string;
    type?: string;
    niches?: string;
    requirements?: string;
    startDate?: string;
    endDate?: string;
    collaborationType?: string;
    [key: string]: string | InfluencerFormErrors | undefined;
}

// Custom Dropdown Component
// interface CustomDropdownProps {
//     value: string;
//     onChange: (value: string) => void;
//     options: { value: string; label: string }[];
//     placeholder: string;
//     className?: string;
// }


// Main Launch Campaign Component
const LaunchCampaign = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formErrors, setFormErrors] = useState<FormErrors>({});
    const pathname = usePathname();
    const currentRole = pathname.split('/')[1];

    // Form state
    const [campaignData, setCampaignData] = useState<Omit<Campaign, 'id' | 'requirements'>>({
        title: '',
        description: '',
        start: '',
        end: '',
        type: 'Paid',
        niches: []
    });

    // Influencer requirements state with individual management
    const [requirements, setRequirements] = useState<Requirement[]>([]);
    const [colors, setColors] = useState<string[]>([]);

    const router = useRouter();
    const { createCampaign, isLoading, error } = useCreateCampaign();

    // Initialize with one influencer form
    useEffect(() => {
        if (requirements.length === 0) {
            addInfluencerCard();
        }
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCampaignData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    const updateRequirement = (id: string, updates: Partial<Requirement>) => {
        setRequirements(prev =>
            prev.map(req =>
                req.id === id ? { ...req, ...updates } : req
            )
        );
        // Clear requirements error when user updates a requirement
        if (formErrors.requirements) {
            setFormErrors(prev => ({ ...prev, requirements: undefined }));
        }
    };

    const removeRequirement = (id: string) => {
        if (requirements.length <= 1) {
            toast.error("At least one influencer form is required");
            return;
        }
        setRequirements(prev => prev.filter(req => req.id !== id));
        setColors(prev => {
            const index = requirements.findIndex(req => req.id === id);
            if (index > -1) {
                const newColors = [...prev];
                newColors.splice(index, 1);
                return newColors;
            }
            return prev;
        });
    };

    const validateForm = () => {
        try {
            const payload = {
                name: campaignData.title,
                description: campaignData.description,
                startDate: campaignData.start,
                endDate: campaignData.end,
                niche: campaignData.niches,
                collaborationType: campaignData.type.toLowerCase() as 'paid' | 'barter' | 'both',
                influencerCategories: requirements.map(req => ({
                    name: `${req.influencerType.charAt(0).toUpperCase()}${req.influencerType.slice(1)} Influencers`,
                    type: req.influencerType.toLowerCase() as 'mega' | 'macro' | 'micro' | 'nano',
                    noOfInfluencers: req.count,
                    minimumPayment: req.paymentMin || 0,
                    maximumPayment: req.paymentMax || 0,
                    negotiablePayment: req.negotiate,
                    contentRequirements: [
                        { name: "Instagram Posts" as const, value: req.posts ? (req.postsCount || 1) : 0 },
                        { name: "Instagram Stories" as const, value: req.story ? (req.storyCount || 1) : 0 },
                        { name: "Instagram Reels" as const, value: req.reels ? (req.reelsCount || 1) : 0 }
                    ].filter(content => content.value > 0)
                }))
            };

            campaignSchema.parse(payload);
            return true;
        } catch (err: any) {
            const errors: FormErrors = {};
            if (err.errors) {
                err.errors.forEach((error: any) => {
                    const path = error.path.join('.');
                    if (path.startsWith('influencerCategories')) {
                        const [index, field] = path.split('.');
                        const reqId = requirements[parseInt(index)].id;
                        if (!errors[reqId]) errors[reqId] = {} as FormErrors;
                        (errors[reqId] as FormErrors)[field] = error.message;
                    } else {
                        errors[path] = error.message;
                    }
                });
            }
            setFormErrors(errors);
            return false;
        }
    };

    const handleLaunchCampaign = async () => {
        try {
            if (!validateForm()) {
                toast.error("Please fill in all required fields marked with *");
                return;
            }

            const payload = {
                name: campaignData.title,
                description: campaignData.description,
                startDate: campaignData.start,
                endDate: campaignData.end,
                niche: campaignData.niches,
                collaborationType: campaignData.type.toLowerCase() as 'paid' | 'barter' | 'both',
                influencerCategories: requirements.map(req => ({
                    name: `${req.influencerType.charAt(0).toUpperCase()}${req.influencerType.slice(1)} Influencers`,
                    type: req.influencerType.toLowerCase() as 'mega' | 'macro' | 'micro' | 'nano',
                    noOfInfluencers: req.count,
                    minimumPayment: req.paymentMin || 0,
                    maximumPayment: req.paymentMax || 0,
                    negotiablePayment: req.negotiate,
                    contentRequirements: [
                        { name: "Instagram Posts" as const, value: req.posts ? (req.postsCount || 1) : 0 },
                        { name: "Instagram Stories" as const, value: req.story ? (req.storyCount || 1) : 0 },
                        { name: "Instagram Reels" as const, value: req.reels ? (req.reelsCount || 1) : 0 }
                    ].filter(content => content.value > 0)
                }))
            };

            const response = await createCampaign(payload);

            if (response.success) {
                setIsModalOpen(true);
                clearAll();
            } else {
                throw new Error(response.error || 'Failed to create campaign');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
            console.error('Error creating campaign:', errorMessage);
            toast.error(errorMessage);
        }
    };

    const addInfluencerCard = () => {
        const color = randomPastelColorGenerator();
        const newRequirement: Requirement = {
            id: `req-${Date.now()}-${Math.random()}`,
            influencerType: '',
            count: 0,
            paymentMin: undefined,
            paymentMax: undefined,
            negotiate: false,
            reels: false,
            posts: false,
            story: false,
            reelsCount: undefined,
            postsCount: undefined,
            storyCount: undefined
        };

        setColors(prev => [...prev, color]);
        setRequirements(prev => [...prev, newRequirement]);
    };

    const randomPastelColorGenerator = (): string => {
        const hue = Math.floor(Math.random() * 360);
        const saturation = Math.floor(Math.random() * 30) + 70;
        const lightness = Math.floor(Math.random() * 20) + 70;
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    };

    const clearAll = () => {
        setCampaignData({
            title: '',
            description: '',
            start: '',
            end: '',
            type: 'Paid',
            niches: []
        });
        setRequirements([]);
        setColors([]);
        // Add one default form after clearing
        addInfluencerCard();
    };

    return (
        <div className="flex flex-col justify-center max-w-7xl mx-auto w-full items-center gap-5 py-14 px-8">
            {/* Back Button */}
            <div className="flex justify-start items-start w-full">
                <button className=" border items-center border-[#2C3E42] px-4 py-2 hover:scale-105 hover:shadow-inner transition-all duration-100 delay-100 ease-linear flex gap-2">
                    <Link href="/" className="flex w-full items-center gap-2">
                        <Image src="/LeftIcons.svg" className="w-5" alt="back" width={20} height={20} />
                        Back
                    </Link>
                </button>
            </div>

            {/* Title */}
            <div className="flex justify-start w-full items-center gap-4">
                <p className="uppercase sm:text-4xl text-3xl lg:text-7xl font-bold font-big-shoulder text-[#2B3D41]">
                    LAUNCH CAMPAIGN
                </p>
            </div>

            {/* Error Display */}
            {error && (
                <div className="w-full p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            {/* Campaign Details Form */}
            <div className="mt-3 w-full relative rounded-md border-2 border-gray-600 bg-white">
                <div className="-z-10 absolute top-2 -left-2 w-full h-full bg-gray-600 rounded-md" />
                <div className="pb-4 p-6 bg-orange-100 rounded-md border-b-2 border-b-gray-600">
                    <h2 className="text-2xl font-bold font-['Helvetica'] uppercase text-zinc-700">
                        Campaign Details
                    </h2>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Campaign Name */}
                    <div>
                        <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal">
                            Campaign Name <span className="text-red-500">*</span>
                        </p>
                        <input
                            type="text"
                            name="title"
                            value={campaignData.title}
                            onChange={handleInputChange}
                            className="mt-2 w-full pt-4 pb-4 px-5 text-lg border border-gray-300"
                        />
                    </div>

                    {/* Niche Selection */}
                    <div>
                        <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal mb-2">
                            Add Niche <span className="text-red-500">*</span>
                        </p>
                        <div className="relative">
                            <MultipleSelector
                                className="py-3 rounded-none"
                                commandProps={{
                                    label: "Select Niches",
                                }}
                                value={campaignData.niches.map(niche => ({ value: niche, label: niche }))}
                                onChange={(options) => {
                                    setCampaignData(prev => ({
                                        ...prev,
                                        niches: options.map(opt => opt.value)
                                    }));
                                }}
                                defaultOptions={[
                                    'Fashion', 'Beauty', 'Lifestyle', 'Technology',
                                    'Food', 'Travel', 'Fitness', 'Gaming', 'Education'
                                ].map(niche => ({ value: niche, label: niche }))}
                                placeholder="Select Niches"
                                emptyIndicator={<p className="text-center text-sm">No results found</p>}
                            />
                        </div>
                    </div>

                    {/* Campaign Description */}
                    <div className="mt-5 md:col-span-1">
                        <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal">
                            Campaign Description <span className="text-red-500">*</span>
                        </p>
                        <textarea
                            name="description"
                            value={campaignData.description}
                            onChange={handleInputChange}
                            rows={4}
                            className="mt-1 block px-5 text-lg w-full shadow-sm sm:text-sm focus:ring-indigo-500 focus:border-indigo-500 border border-gray-300 rounded-md py-8"
                        />
                    </div>

                    {/* Collaboration Type and Dates */}
                    <div className="md:col-span-1 space-y-8">
                        <div>
                            <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal">
                                Type of Collaboration <span className="text-red-500">*</span>
                            </p>
                            <div className="flex mt-2">
                                {['Paid', 'Barter', 'Both'].map((type) => (
                                    <label key={type} className="flex items-center mr-4">
                                        <input
                                            type="radio"
                                            name="type"
                                            value={type}
                                            checked={campaignData.type === type}
                                            onChange={handleInputChange}
                                            className="focus:ring-indigo-500 h-5 w-5 text-indigo-600 border-gray-300"
                                        />
                                        <p className="ml-2 text-lg font-normal text-zinc-500 font-['Helvetica'] leading-snug">
                                            {type}
                                        </p>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4 w-full">
                            <div className="flex flex-col w-1/2">
                                <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal">
                                    Start Date <span className="text-red-500">*</span>
                                </p>
                                <input
                                    type="date"
                                    name="start"
                                    value={campaignData.start}
                                    onChange={handleInputChange}
                                    className="mt-1 w-full border-2 bg-white font-normal text-zinc-500 font-['Helvetica'] leading-snug py-4 px-5 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-lg border-gray-300"
                                />
                            </div>
                            <div className="flex flex-col w-1/2">
                                <p className="text-gray-700 text-xl font-medium font-['Helvetica'] leading-normal">
                                    End Date <span className="text-red-500">*</span>
                                </p>
                                <input
                                    type="date"
                                    name="end"
                                    value={campaignData.end}
                                    onChange={handleInputChange}
                                    className="mt-1 w-full border-2 bg-white font-normal text-zinc-500 font-['Helvetica'] leading-snug py-4 px-5 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-lg border-gray-300"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Influencer Cards */}
            {requirements.map((requirement, index) => (
                <InfluencerFormCard
                    key={requirement.id}
                    requirement={requirement}
                    number={index + 1}
                    color={colors[index]}
                    onUpdate={updateRequirement}
                    onRemove={removeRequirement}
                    errors={formErrors[requirement.id] as InfluencerFormErrors | undefined}
                />
            ))}

            {/* Action Buttons */}
            <div className="container mx-auto px-4 py-6">
                <div className="flex flex-col items-start mb-4 gap-5">
                    <button
                        onClick={addInfluencerCard}
                        className="flex items-center gap-x-2 px-4 py-2 border border-transparent text-orange-500 text-xl font-medium font-['Helvetica'] leading-normal rounded-md focus:outline-none active:text-white hover:text-white hover:bg-orange-500 transition duration-150 ease-in-out"
                    >
                        <Plus />
                        Add Influencer Detail
                    </button>

                    <div className="flex justify-between border-gray-200 w-full mt-4">
                        <button
                            onClick={clearAll}
                            className="text-xl border-2 rounded-md px-6 py-2 border-gray-900 font-medium font-['Helvetica'] leading-normal text-gray-600 hover:text-gray-800 focus:outline-none focus:underline transition duration-150 ease-in-out"
                        >
                            Clear All
                        </button>
                        <button
                            onClick={handleLaunchCampaign}
                            disabled={isLoading}
                            className={`px-6 py-2 border border-transparent text-white text-xl font-medium font-['Helvetica'] leading-normal rounded-md bg-orange-600 hover:bg-orange-700 focus:outline-none focus:border-orange-800 focus:ring-orange active:bg-orange-800 transition duration-150 ease-in-out ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Launching...' : 'Launch Campaign'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4 transform transition-all scale-100 opacity-100">
                        <div className="text-center">
                            {/* Success Icon */}
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                                <svg
                                    className="h-6 w-6 text-green-600"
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
                            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-8">
                                Campaign Created Successfully!
                            </h3>

                            {/* Go to Campaigns Button */}
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    router.push(`/${currentRole}`);
                                }}
                                className="mt-4 w-full cursor-pointer inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:text-sm"
                            >
                                Go to Home
                            </button>
                            <button
                                onClick={() => {
                                    setIsModalOpen(false);
                                    router.push(`/${currentRole}/launch-campaign`);
                                }}
                                className="mt-4 w-full cursor-pointer inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:text-sm"
                            >
                                Create New Campaign
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LaunchCampaign;