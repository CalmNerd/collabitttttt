'use client'

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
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
        <div key={i} className="flex space-x-4 mb-2">
            <div className="h-12 bg-gray-200 rounded w-full"></div>
        </div>
    ));
    return (
        <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded-t mb-2"></div>
            {rows}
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
                return "bg-yellow-100 text-yellow-800";
            case "ACCEPT":
                return "bg-green-100 text-green-800";
            case "REJECT":
                return "bg-red-100 text-red-800";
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
        <div className="min-h-screen bg-[#F3F2EF] sm:pt-20">
            <div className="bg-white w-full max-w-[90rem] lg:w-[60%] min-h-screen border mx-auto flex flex-col rounded-md">
                {/* Header - Card Style */}
                <div className="flex flex-col items-center border-b border-gray-200 relative flex-shrink-0 rounded-t-md">
                    <div className="bg-gray-100 min-h-28 w-full p-8 flex flex-col items-center border-b border-gray-200 relative rounded-t-md">
                        <div className="absolute sm:-top-16 top-2 left-0">
                            <button
                                onClick={() => router.back()}
                                className="text-gray-600 hover:text-gray-800 flex items-center gap-1 border border-gray-200 px-1 py-0.5 font-medium cursor-pointer"
                            >
                                <ChevronLeft className="w-5 h-5" />
                                Back
                            </button>
                        </div>
                    </div>
                    {/* Campaign Card Skeleton or Error */}
                    {loading ? (
                        <div className="relative flex min-h-32 flex-col items-start w-full animate-pulse">
                            <div className="absolute -top-14 flex items-start px-8 gap-4 w-full flex-col mb-4">
                                <div className="w-28 h-28 bg-gray-200 rounded-full" />
                                <div className="h-8 w-1/3 bg-gray-200 rounded mb-2" />
                            </div>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 w-full text-center py-4">{error}</div>
                    ) : campaign && (
                        <div className="relative flex min-h-32 flex-col items-start px-4 w-full">
                            <div className='absolute -top-0 right-24'>
                                <EditCampaignDialog
                                    campaign={campaign}
                                    onSave={fetchCampaign}
                                />
                            </div>
                            <div className="absolute -top-14 flex items-start px-8 gap-4 w-full flex-col mb-4">
                                <div className="relative w-28 h-28 overflow-hidden border-2 border-gray-200">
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
                                <h1 className="text-2xl md:text-3xl font-bold capitalize">
                                    {campaign.name}
                                </h1>
                            </div>
                        </div>
                    )}
                </div>
                {/* Content */}
                <div className="flex-1 px-4">
                    {/* Requirements Section Skeleton/Error */}
                    {loading ? (
                        <div className="mb-8 animate-pulse">
                            <div className="h-6 w-1/4 bg-gray-200 rounded mb-4" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-gray-100 rounded-lg px-4 py-6">
                                    <div className="h-4 w-1/2 bg-gray-200 rounded mb-2" />
                                    <div className="h-4 w-1/3 bg-gray-200 rounded mb-2" />
                                    <div className="h-4 w-1/4 bg-gray-200 rounded mb-2" />
                                </div>
                                <div className="bg-gray-100 rounded-lg px-4 py-6">
                                    <div className="h-4 w-1/2 bg-gray-200 rounded mb-2" />
                                    <div className="h-4 w-1/3 bg-gray-200 rounded mb-2" />
                                </div>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 w-full text-center py-4">{error}</div>
                    ) : campaign && (
                        <>
                            {/* Details Section */}
                            <div className="mb-6 mt-4">
                                <h2 className="text-lg font-bold mb-2">Details</h2>
                                <p className="text-gray-700 break-words">{campaign.description}</p>
                            </div>

                            {/* Requirements Section */}
                            <div className="mb-8">
                                <h2 className="text-lg font-bold mb-4">Campaign Requirements</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Collaboration Type and Payment */}
                                    <div className='bg-gray-50 rounded-lg px-4 py-2'>
                                        <h3 className="text-md font-semibold mb-2">Collaboration Details</h3>
                                        <div className="space-y-2">
                                            <p className="text-gray-700 capitalize">
                                                Type: {campaign.collaborationType}
                                            </p>
                                            {campaign.influencerCategories.map((category: InfluencerCategory, index: number) => (
                                                <div key={index} className="text-gray-700">
                                                    <p className="capitalize">{category.type} Influencers:</p>
                                                    <ul className="list-disc list-inside pl-4 text-sm">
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
                                        <h3 className="text-md font-semibold mb-2">Content Requirements</h3>
                                        <div className="space-y-2">
                                            {campaign.influencerCategories.map((category: InfluencerCategory, index: number) => (
                                                <div key={index}>
                                                    <p className="text-gray-700 capitalize mb-1">
                                                        {category.type} Influencers:
                                                    </p>
                                                    <ul className="list-disc list-inside pl-4 text-sm">
                                                        {Object.entries(category.contentRequirements).map(([name, value], reqIndex) => (
                                                            <li key={reqIndex} className="text-gray-700">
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
                    <div className="hidden md:flex mb-6 bg-gray-100 rounded-lg w-fit mx-auto">
                        {['All', 'ACCEPT', 'REJECT', 'PENDING'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => handleTabChange(tab)}
                                className={`px-8 py-2 font-medium rounded-lg transition-all ${activeTab === tab
                                    ? 'bg-white text-orange-600 shadow'
                                    : 'text-gray-500 hover:text-orange-600'
                                    }`}
                            >
                                {tab === 'ACCEPT' ? 'Accepted' :
                                    tab === 'REJECT' ? 'Rejected' :
                                        tab === 'PENDING' ? 'Pending' : 'All'
                                }
                            </button>
                        ))}
                    </div>
                    {/* Select dropdown for small screens */}
                    <div className="block md:hidden mb-6 w-full max-w-xs mx-auto">
                        <select
                            value={activeTab}
                            onChange={e => handleTabChange(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="All">All</option>
                            <option value="ACCEPT">Accepted</option>
                            <option value="REJECT">Rejected</option>
                            <option value="PENDING">Pending</option>
                        </select>
                    </div>
                    {/* Search and Controls (always visible) */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">Show</span>
                            <select
                                value={limit}
                                onChange={(e) => updateEntriesPerPage(Number(e.target.value))}
                                className="border border-gray-300 rounded px-3 py-1 text-sm"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                            <span className="text-sm text-gray-600">entries</span>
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
                    {/* Applicants Table Skeleton/Error/Data */}
                    {modalLoading && (
                        <TableSkeleton />
                    )}
                    {modalError && !modalLoading && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                            {modalError}
                        </div>
                    )}
                    {!modalLoading && !modalError && (
                        <div className="overflow-x-auto h-full min-h-[calc(100vh-61vh)] relative">
                            <table className="w-full border-collapse border border-gray-200 rounded-lg overflow-hidden">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 p-3 text-left">
                                            <input
                                                type="checkbox"
                                                onChange={(e) => handleSelectAll(e.target.checked)}
                                                checked={selectedEntries.length === getFilteredApplicants().length && getFilteredApplicants().length > 0}
                                            />
                                        </th>
                                        <th className="border border-gray-200 p-3 text-left font-medium">Name</th>
                                        <th className="border border-gray-200 p-3 text-left font-medium">Contact</th>
                                        <th className="border border-gray-200 p-3 text-left font-medium">Category</th>
                                        <th className="border border-gray-200 p-3 text-left font-medium">Status</th>
                                        <th className="border border-gray-200 p-3 text-left font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {getFilteredApplicants().length > 0 ? (
                                        getFilteredApplicants().map((applicant) => (
                                            <tr key={applicant.id} className="hover:bg-gray-50">
                                                <td className="border border-gray-200 p-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedEntries.includes(applicant.id)}
                                                        onChange={(e) => handleSelectEntry(applicant.id, e.target.checked)}
                                                    />
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <div>
                                                        <p className="font-medium">{applicant.influencer.username}</p>
                                                        <p className="text-sm text-gray-500">{applicant.influencer.role}</p>
                                                    </div>
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <div>
                                                        <p>{applicant.influencer.email}</p>
                                                    </div>
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <p className="capitalize">{applicant.category.type}</p>
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(applicant.status)}`}>
                                                        {applicant.status.charAt(0).toUpperCase() + applicant.status.slice(1).toLowerCase()}
                                                    </span>
                                                </td>
                                                <td className="border border-gray-200 p-3">
                                                    <select
                                                        onChange={(e) => handleStatusChange(applicant, e.target.value as 'ACCEPT' | 'REJECT' | 'PENDING')}
                                                        value={applicant.status}
                                                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                                                    >
                                                        <option value="PENDING">Pending</option>
                                                        <option value="ACCEPT">Accept</option>
                                                        <option value="REJECT">Reject</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="border border-gray-200 p-4 text-center text-gray-500">
                                                No applicants found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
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