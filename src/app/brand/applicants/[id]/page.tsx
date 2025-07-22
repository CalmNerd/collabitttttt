'use client'

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import Pagination from '@/components/shared/Marketplace/Pagination';
import EditCampaignDialog from '@/components/brand/EditCampaignDialog';
import api from '@/lib/api/axios';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { Campaign, CampaignApplicant, InfluencerCategory } from '@/lib/types/campaign';

const LoadingSpinner = () => (
    <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
    </div>
);

const TableSkeleton = () => {
    const rows = Array.from({ length: 5 }, (_, i) => (
        <tr key={i} className="border-b border-gray-300">
            <td className="p-3">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
            </td>
            <td className="p-3">
                <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-3 bg-gray-200 rounded w-20"></div>
                </div>
            </td>
            <td className="p-3">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
            </td>
            <td className="p-3">
                <div className="h-4 bg-gray-200 rounded w-16"></div>
            </td>
            <td className="p-3 text-center">
                <div className="h-6 bg-gray-200 rounded w-16 mx-auto"></div>
            </td>
            <td className="p-3">
                <div className="h-8 bg-gray-200 rounded w-20"></div>
            </td>
        </tr>
    ));
    
    return (
        <div className="overflow-x-auto h-full min-h-[calc(100vh-61vh)] relative px-4 animate-pulse">
            <div className="border border-gray-300 rounded-lg overflow-hidden">
                <table className="w-full border-collapse">
                    <thead className="bg-gray-50">
                        <tr className="border-b border-gray-300">
                            <th className="p-3 text-left">
                                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                            </th>
                            <th className="text-black/80 p-3 text-left font-semibold text-sm">Name</th>
                            <th className="text-black/80 p-3 text-left font-semibold text-sm">Contact</th>
                            <th className="text-black/80 p-3 text-left font-semibold text-sm">Category</th>
                            <th className="text-black/80 p-3 text-center font-semibold text-sm">Status</th>
                            <th className="text-black/80 p-3 text-center font-semibold text-sm">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const defaultLimit = 10;

const CampaignApplicantsPage = () => {
    const router = useRouter();
    const pathname = usePathname();
    const id = pathname.split('/').pop();

    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [applicants, setApplicants] = useState<CampaignApplicant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [activeTab, setActiveTab] = useState('All');
    const [limit, setLimit] = useState(defaultLimit);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedEntries, setSelectedEntries] = useState<number[]>([]);

    // Add mounted state to prevent hydration mismatch
    const [mounted, setMounted] = useState(false);

    // Set mounted to true after component mounts
    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch campaign details
    const fetchCampaign = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        setError(null);
        try {
            const res = await api.get(API_ENDPOINTS.campaigns.detail(id));
            if (res.data.success) {
                setCampaign(res.data.data);
            } else {
                setError(res.data.error || 'Failed to fetch campaign');
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to fetch campaign');
        } finally {
            setLoading(false);
        }
    }, [id]);

    // Fetch applicants
    const fetchApplicants = useCallback(async (page = 1, status = activeTab) => {
        if (!id) return;

        setModalLoading(true);
        setModalError(null);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
            });
            if (status && status !== 'All') params.append('status', status);
            const url = `${API_ENDPOINTS.campaigns.applicants(id)}?${params.toString()}`;
            const res = await api.get(url);
            if (res.data.success) {
                setApplicants(res.data.data.data);
                setTotalPages(res.data.data.meta.totalPages);
            } else {
                setModalError(res.data.error || 'Failed to fetch applicants');
                setApplicants([]);
                setTotalPages(1);
            }
        } catch (err: any) {
            setModalError(err?.message || 'Failed to fetch applicants');
            setApplicants([]);
            setTotalPages(1);
        } finally {
            setModalLoading(false);
        }
    }, [id, limit, activeTab]);

    useEffect(() => {
        if (id && mounted) {
            fetchCampaign();
        }
    }, [id, fetchCampaign, mounted]);

    useEffect(() => {
        if (id && mounted) {
            fetchApplicants(currentPage, activeTab);
        }
    }, [id, currentPage, activeTab, limit, fetchApplicants, mounted]);

    const getFilteredApplicants = () => {
        if (!applicants) return [];
        if (searchTerm) {
            return applicants.filter(applicant =>
                applicant.influencer.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                applicant.influencer.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        return applicants;
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedEntries(getFilteredApplicants().map(app => app.id));
        } else {
            setSelectedEntries([]);
        }
    };

    const handleSelectEntry = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedEntries([...selectedEntries, id]);
        } else {
            setSelectedEntries(selectedEntries.filter(entryId => entryId !== id));
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-[#FEFFE5] text-[#FFBC10]";
            case "ACCEPT":
                return "bg-[#EBFDFF] text-[#1ABBB9]";
            case "REJECT":
                return "bg-[#FFF0F0] text-[#EB5757]";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const handleStatusChange = async (applicant: CampaignApplicant, newStatus: 'ACCEPT' | 'REJECT' | 'PENDING') => {
        if (!campaign) return;
        setModalLoading(true);
        setModalError(null);
        try {
            const url = API_ENDPOINTS.campaigns.updateApplicationStatus(
                campaign.id.toString(),
                applicant.category.id.toString(),
                applicant.id.toString()
            );
            const res = await api.patch(url, { type: newStatus });
            if (res.data.success) {
                await fetchApplicants(currentPage, activeTab);
            } else {
                setModalError(res.data.error || 'Failed to update status');
            }
        } catch (err: any) {
            setModalError(err?.message || 'Failed to update status');
        } finally {
            setModalLoading(false);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
        setCurrentPage(1);
    };

    const updateEntriesPerPage = (newLimit: number) => {
        setLimit(newLimit);
        setCurrentPage(1);
    };

    // Show loading state until component is mounted
    if (!mounted) {
        return <LoadingSpinner />;
    }

    return (
        <div className="min-h-screen bg-[#F3F2EF] sm:pt-16">
            <div className="bg-white w-full max-w-[90rem] lg:w-[60%] min-h-screen border border-gray-300 mx-auto flex flex-col rounded-t-md">
                {/* Header - Card Style */}
                <div className="flex flex-col items-center relative flex-shrink-0 border-b border-gray-300 rounded-md">
                    <div className="bg-gray-500 min-h-36 w-full p-8 flex flex-col items-center border-b border-gray-300 relative rounded-t-md">
                        <div className="absolute sm:-top-12 top-2 left-0">
                            <button
                                onClick={() => router.back()}
                                className="text-gray-600 hover:text-gray-800 flex items-center gap-1 border border-gray-300 px-1 py-0.5 font-medium cursor-pointer"
                            >
                                <ChevronLeft className="w-5 h-5" />
                                Back
                            </button>
                        </div>
                    </div>
                    {/* Campaign Card Skeleton or Error */}
                    {loading ? (
                        <div className="relative flex min-h-[16.1875rem] rounded-b-md flex-col items-start px-4 w-full animate-pulse">
                            <div className="absolute top-4 right-4">
                                <div className="w-16 h-8 bg-gray-200 rounded"></div>
                            </div>
                            <div className="absolute -top-14 flex items-start px-8 gap-4 mx-auto flex-col mb-4">
                                <div className="w-28 h-28 bg-gray-200 border-2 border-white" />
                                <div className="h-8 w-48 bg-gray-200 rounded mb-2" />
                            </div>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 w-full text-center py-4">{error}</div>
                    ) : campaign && (
                        <div className="relative flex min-h-[16.1875rem] rounded-b-md flex-col items-start px-4 w-full">
                            <div className='absolute -top-0 right-24'>
                                <EditCampaignDialog
                                    campaign={campaign}
                                    onSave={fetchCampaign}
                                />
                            </div>
                            <div className="absolute -top-14 flex items-start px-8 gap-4 mx-auto flex-col mb-4">
                                <div className="relative w-28 h-28 overflow-hidden border-2 border-white">
                                    <img
                                        src={campaign.banner || '/campaign.png'}
                                        alt={campaign.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.onerror = null;
                                            target.src = '/campaign.png';
                                        }}
                                    />
                                </div>
                                <div className="text-xl md:text-2xl font-semibold capitalize">
                                    {campaign.name}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                {/* Content */}
                <div className="flex-1">
                    {/* Requirements Section Skeleton/Error */}
                    {loading ? (
                        <div className="mb-8 animate-pulse">
                            {/* Details Section Skeleton */}
                            <div className="mb-6 mt-4 w-full px-4">
                                <div className="h-6 w-16 bg-gray-200 rounded mb-2" />
                                <div className="h-4 bg-gray-200 rounded w-full mb-1" />
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-1" />
                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                            </div>
                            
                            {/* Requirements Section Skeleton */}
                            <div className="mb-8 w-full px-4">
                                <div className="h-6 w-32 bg-gray-200 rounded mb-4" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className='bg-gray-50 rounded-lg px-4 py-2'>
                                        <div className="h-5 w-40 bg-gray-200 rounded mb-2" />
                                        <div className="space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-24 mb-1" />
                                            <div className="h-4 bg-gray-200 rounded w-32 mb-1" />
                                            <div className="h-4 bg-gray-200 rounded w-28" />
                                        </div>
                                    </div>
                                    <div className='bg-gray-50 rounded-lg px-4 py-2'>
                                        <div className="h-5 w-44 bg-gray-200 rounded mb-2" />
                                        <div className="space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-36 mb-1" />
                                            <div className="h-4 bg-gray-200 rounded w-28 mb-1" />
                                            <div className="h-4 bg-gray-200 rounded w-32" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 w-full text-center py-4">{error}</div>
                    ) : campaign && (
                        <>
                            {/* Details Section */}
                            <div className="mb-6 mt-4 w-full px-4">
                                <h2 className="text-xl font-semibold mb-2">Details</h2>
                                <p className="text-black/60 break-words">{campaign.description}</p>
                            </div>

                            {/* Requirements Section */}
                            <div className="mb-8 w-full px-4">
                                <h2 className="text-xl font-semibold mb-4">Requirements</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Collaboration Type and Payment */}
                                    <div className='bg-gray-50 rounded-lg px-4 py-2'>
                                        <h3 className="text-lg font-semibold mb-2">Collaboration Details</h3>
                                        <div className="space-y-2">
                                            <p className="text-black/60 capitalize">
                                                Type: {campaign.collaborationType}
                                            </p>
                                            {campaign.influencerCategories.map((category: InfluencerCategory, index: number) => (
                                                <div key={index} className="text-black/60">
                                                    <p className="capitalize">{category.type} Influencers:</p>
                                                    <ul className="list-disc list-inside pl-4 text-sm text-black/60">
                                                        <li>Required: {category.noOfInfluencers}</li>
                                                        {category.minimumPayment !== undefined && category.maximumPayment !== undefined && (
                                                            <li>Payment: ₹{category.minimumPayment} - ₹{category.maximumPayment}</li>
                                                        )}
                                                        {category.negotiablePayment && (
                                                            <li>Payment is negotiable</li>
                                                        )}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Content Requirements */}
                                    <div className='bg-gray-50 rounded-lg px-4 py-2'>
                                        <h3 className="text-lg font-semibold mb-2">Content Requirements</h3>
                                        <div className="space-y-2">
                                            {campaign.influencerCategories.map((category: InfluencerCategory, index: number) => (
                                                <div key={index}>
                                                    <p className="text-black/60 capitalize mb-1">
                                                        {category.type} Influencers:
                                                    </p>
                                                    <ul className="list-disc list-inside pl-4 text-sm text-black/60">
                                                        {Object.entries(category.contentRequirements).map(([name, value], reqIndex) => (
                                                            <li key={reqIndex} className="text-black/60">
                                                                {name}: {value}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    {/* Tabs - Pill/Segmented Style (always visible) */}
                    <div className='hidden md:block w-full border-b border-gray-300'>
                        <div className="hidden md:flex mb-6 p-0.5 bg-gray-100 rounded-sm w-fit mx-auto">
                            {['All', 'ACCEPT', 'REJECT', 'PENDING'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => handleTabChange(tab)}
                                    className={`px-8 py-0.5 flex items-center justify-center w-28 cursor-pointer rounded-sm transition-all ${activeTab === tab
                                        ? 'bg-white text-black shadow'
                                        : 'text-gray-500 hover:text-black'
                                        }`}
                                >
                                    {tab === 'ACCEPT' ? 'Shortlisted' :
                                        tab === 'REJECT' ? 'Rejected' :
                                            tab === 'PENDING' ? 'Pending' : 'All'
                                    }
                                </button>
                            ))}
                        </div>
                    </div>
                    {/* Select dropdown for small screens */}
                    <div className='block md:hidden border-b border-gray-300 pb-6'>
                        <div className="px-4 w-full max-w-xs mx-auto">
                            <select
                                value={activeTab}
                                onChange={e => handleTabChange(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                            >
                                <option value="All">All</option>
                                <option value="ACCEPT">Shortlisted</option>
                                <option value="REJECT">Rejected</option>
                                <option value="PENDING">Pending</option>
                            </select>
                        </div>
                    </div>
                    {/* Search and Controls (always visible) */}
                    {getFilteredApplicants().length > 0 && (
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4">
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-black/80">Show</span>
                                <select
                                    value={limit}
                                    onChange={(e) => updateEntriesPerPage(Number(e.target.value))}
                                    className="border border-gray-300 rounded-md px-4 py-2"
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>
                                <span className="text-sm text-black/80">entries</span>
                            </div>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search name, email, or etc."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="border border-gray-300 rounded-lg px-4 py-2 pl-10 w-64"
                                />
                                <svg
                                    className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                    />
                                </svg>
                            </div>
                        </div>
                    )}
                    {/* Applicants Table Skeleton/Error/Data */}
                    {modalLoading && (
                        <TableSkeleton />
                    )}
                    {modalError && !modalLoading && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                            {modalError}
                        </div>
                    )}
                    {!modalLoading && !modalError && (
                        <div className="overflow-x-auto h-full min-h-[calc(100vh-61vh)] relative px-4">
                            {getFilteredApplicants().length > 0 ? (
                                <div className="border border-gray-300 rounded-lg overflow-hidden overflow-x-auto">
                                    <table className="w-full border-collapse">
                                        <thead className="bg-gray-50">
                                            <tr className="border-b border-gray-300">
                                                <th className="p-3 text-left">
                                                    <input
                                                        type="checkbox"
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                        checked={selectedEntries.length === getFilteredApplicants().length && getFilteredApplicants().length > 0}
                                                    />
                                                </th>
                                                <th className="text-black/80 p-3 text-left font-semibold text-sm">Name</th>
                                                <th className="text-black/80 p-3 text-left font-semibold text-sm">Contact</th>
                                                <th className="text-black/80 p-3 text-left font-semibold text-sm">Category</th>
                                                <th className="text-black/80 p-3 text-center font-semibold text-sm">Status</th>
                                                <th className="text-black/80 p-3 text-center font-semibold text-sm">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {getFilteredApplicants().map((applicant) => (
                                                <tr key={applicant.id} className="hover:bg-gray-50 border-b border-gray-300">
                                                    <td className="p-3 overflow-hidden">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedEntries.includes(applicant.id)}
                                                            onChange={(e) => handleSelectEntry(applicant.id, e.target.checked)}
                                                        />
                                                    </td>
                                                    <td className="p-3">
                                                        <div>
                                                            <p className="font-semibold text-sm text-black/80 capitalize">{applicant.influencer.username}</p>
                                                            <p className="text-sm text-black/50 capitalize">{applicant.influencer.role}</p>
                                                        </div>
                                                    </td>
                                                    <td className="p-3">
                                                        <div>
                                                            <p className="text-sm text-black/50 capitalize">{applicant.influencer.email}</p>
                                                        </div>
                                                    </td>
                                                    <td className="p-3">
                                                        <p className="capitalize text-sm text-black/50">{applicant.category.type}</p>
                                                    </td>
                                                    <td className="p-3 text-center">
                                                        <span className={`px-3 py-2 rounded-sm text-xs font-semibold ${getStatusBadgeClass(applicant.status)}`}>
                                                            {applicant.status === 'PENDING' ? 'Pending' :
                                                                applicant.status === 'REJECT' ? 'Rejected' :
                                                                    applicant.status === 'ACCEPT' ? 'Shortlisted' :
                                                                        applicant.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-3">
                                                        <div className="relative">
                                                            <select
                                                                onChange={(e) => handleStatusChange(applicant, e.target.value as 'ACCEPT' | 'REJECT' | 'PENDING')}
                                                                value={applicant.status}
                                                                className="w-20 h-8 px-2 text-sm appearance-none cursor-pointer text-transparent focus:outline-none rounded focus:outline-none focus:ring-none"
                                                            >
                                                                <option value="PENDING" className="text-black">Pending</option>
                                                                <option value="ACCEPT" className="text-black">Accept</option>
                                                                <option value="REJECT" className="text-black">Reject</option>
                                                            </select>
                                                            <div className="absolute inset-y-0 right-8 flex items-center pointer-events-none bg-white px-2 rounded-sm">
                                                                <ChevronDown className="w-4 h-4 text-gray-400" />
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className='w-full h-full py-8 my- flex items-center justify-center'>
                                    <p className='text-center text-gray-500 w-full'>
                                        No applicants found
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    {/* Pagination */}
                    <div className="relative mt-6 w-full max-w-[90rem] lg:w-[60%] mx-auto">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            onPreviousPage={handlePreviousPage}
                            onNextPage={handleNextPage}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CampaignApplicantsPage;