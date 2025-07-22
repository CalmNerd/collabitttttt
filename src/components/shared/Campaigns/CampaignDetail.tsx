// import React from 'react';
// // import { usePathname } from 'next/navigation';
// import Image from 'next/image';
// import { Campaign } from '@/lib/types/campaign';
// import { ArrowLeft } from 'lucide-react';

// // Format date function
// const formatDate = (dateString: string) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric'
//     });
// };

// interface CampaignDetailProps {
//     campaign: Campaign;
//     onBack: () => void;
// }

// const CampaignDetail: React.FC<CampaignDetailProps> = ({ campaign, onBack }) => {
//     // const pathname = usePathname();

//     // Determine campaign status based on dates
//     const getCampaignStatus = (startDate: string, endDate: string) => {
//         const now = new Date();
//         const start = new Date(startDate);
//         const end = new Date(endDate);

//         if (now < start) return 'Upcoming';
//         if (now > end) return 'Past';
//         return 'Ongoing';
//     };

//     const status = getCampaignStatus(campaign.startDate, campaign.endDate);

//     return (
//         <div className="fixed top-0 left-0 w-full z-30 h-[calc(100vh-64px)] mt-16 overflow-hidden bg-white">
//             <div className="h-full overflow-y-auto hide-scrollbar bg-white">
//                 <div className="bg-white w-full max-w-[90rem] px-4 border mx-auto flex flex-col">
//                     {/* Header - Card Style */}
//                     <div className="flex flex-col items-center border-b border-gray-200 relative flex-shrink-0">
//                         <div className="bg-gray-100 min-h-28 w-full p-8 flex flex-col items-center border-b border-gray-200 relative">
//                             <div className="absolute top-2 left-4">
//                                 <button
//                                     onClick={onBack}
//                                     className="text-gray-600 hover:text-gray-800 flex items-center gap-2 font-medium cursor-pointer"
//                                 >
//                                     <ArrowLeft className="w-5 h-5" />
//                                     Back to Campaigns
//                                 </button>
//                             </div>
//                         </div>

//                         <div className="relative flex min-h-32 flex-col items-start w-full">
//                             <div className="absolute -top-14 flex items-start px-8 gap-4 w-full flex-col mb-4">
//                                 <div className="relative w-28 h-28 overflow-hidden border-2 border-gray-200 rounded-lg">
//                                     <Image
//                                         src={campaign.banner || '/campaign.png'}
//                                         alt={campaign.name}
//                                         className="w-full h-full object-cover"
//                                         width={112}
//                                         height={112}
//                                         onError={(e) => {
//                                             const target = e.target as HTMLImageElement;
//                                             target.onerror = null;
//                                             target.src = '/campaign.png';
//                                         }}
//                                     />
//                                 </div>
//                                 <h1 className="text-2xl md:text-3xl font-bold capitalize">
//                                     {campaign.name}
//                                 </h1>
//                             </div>
//                         </div>
//                     </div>

//                     {/* Content */}
//                     <div className="flex-1 p-8">
//                         {/* Campaign Status and Dates */}
//                         <div className="mb-8 bg-gray-50 rounded-lg px-4 py-4">
//                             <div className="flex justify-between items-center">
//                                 <div className="flex items-center gap-2">
//                                     <svg
//                                         xmlns="http://www.w3.org/2000/svg"
//                                         width="20"
//                                         height="20"
//                                         viewBox="0 0 24 24"
//                                         fill="none"
//                                         stroke="currentColor"
//                                         strokeWidth="2"
//                                         strokeLinecap="round"
//                                         strokeLinejoin="round"
//                                         className="text-gray-600"
//                                     >
//                                         <rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect>
//                                         <line x1="16" y1="2" x2="16" y2="6"></line>
//                                         <line x1="8" y1="2" x2="8" y2="6"></line>
//                                         <line x1="3" y1="10" x2="21" y2="10"></line>
//                                     </svg>
//                                     <p className="text-[#2C3E42]">
//                                         {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
//                                     </p>
//                                 </div>
//                                 <div>
//                                     <span
//                                         className={`text-white px-4 py-2 rounded-md ${status === "Ongoing" ? 'bg-[#279C9C]' :
//                                             status === "Upcoming" ? 'bg-[#AC71F0]' :
//                                                 'bg-gray-500'
//                                             }`}
//                                     >
//                                         {status}
//                                     </span>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Requirements Section */}
//                         <div className="mb-8">
//                             <h2 className="text-lg font-bold mb-4">Campaign Requirements</h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                 {/* Collaboration Type and Payment */}
//                                 <div className='bg-gray-50 rounded-lg px-4 py-4'>
//                                     <h3 className="text-lg font-semibold mb-2">Collaboration Details</h3>
//                                     <div className="space-y-2">
//                                         <p className="text-gray-700 capitalize">
//                                             <strong>Type:</strong> {campaign.collaborationType}
//                                         </p>
//                                         {campaign.influencerCategories && campaign.influencerCategories.length > 0 && campaign.influencerCategories.map((category, index) => (
//                                             <div key={index} className="text-gray-700">
//                                                 <p className="capitalize font-medium">{category.type} Influencers:</p>
//                                                 <ul className="list-disc list-inside pl-4 text-sm space-y-1">
//                                                     <li>Required: {category.noOfInfluencers}</li>
//                                                     {category.minimumPayment !== undefined && category.maximumPayment !== undefined && (
//                                                         <li>Payment: ₹{category.minimumPayment} - ₹{category.maximumPayment}</li>
//                                                     )}
//                                                     {category.negotiablePayment && (
//                                                         <li>Payment is negotiable</li>
//                                                     )}
//                                                 </ul>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 </div>

//                                 {/* Content Requirements */}
//                                 <div className='bg-gray-50 rounded-lg px-4 py-4'>
//                                     <h3 className="text-lg font-semibold mb-2">Content Requirements</h3>
//                                     <div className="space-y-2">
//                                         {campaign.influencerCategories && campaign.influencerCategories.length > 0 && campaign.influencerCategories.map((category, index) => (
//                                             <div key={index}>
//                                                 <p className="text-gray-700 capitalize mb-1 font-medium">
//                                                     {category.type} Influencers:
//                                                 </p>
//                                                 {category.contentRequirements && (
//                                                     <ul className="list-disc list-inside pl-4 text-sm space-y-1">
//                                                         {Object.entries(category.contentRequirements).map(([name, value], reqIndex) => (
//                                                             <li key={reqIndex} className="text-gray-700">
//                                                                 <span className="capitalize">{name.replace(/([A-Z])/g, ' $1').trim()}:</span> {value}
//                                                             </li>
//                                                         ))}
//                                                     </ul>
//                                                 )}
//                                             </div>
//                                         ))}
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Details Section */}
//                         <div className="mb-6 bg-gray-50 rounded-lg px-4 py-4">
//                             <h2 className="text-lg font-bold mb-2">Campaign Description</h2>
//                             <p className="text-gray-700 leading-relaxed">{campaign.description}</p>
//                         </div>

//                         {/* Niches Section */}
//                         <div className="mb-6 bg-gray-50 rounded-lg px-4 py-4">
//                             <h2 className="text-lg font-bold mb-2">Niche</h2>
//                             <div className="flex flex-wrap gap-2">
//                                 {campaign.niche && campaign.niche.length > 0 ? (
//                                     campaign.niche.map((tag, index) => (
//                                         <span key={index} className="bg-white border border-gray-200 px-3 py-1 rounded-full text-sm font-medium">
//                                             {tag}
//                                         </span>
//                                     ))
//                                 ) : (
//                                     <p className="text-gray-500">No specific niches mentioned</p>
//                                 )}
//                             </div>
//                         </div>

//                         {/* Additional Campaign Info if needed*/}
//                         {/* {(campaign.goals || campaign.targetAudience || campaign.brandGuidelines) && (
//                             <div className="mb-6 bg-gray-50 rounded-lg px-4 py-4">
//                                 <h2 className="text-lg font-bold mb-2">Additional Information</h2>
//                                 <div className="space-y-3">
//                                     {campaign.goals && (
//                                         <div>
//                                             <h3 className="font-semibold text-gray-800">Campaign Goals:</h3>
//                                             <p className="text-gray-700">{campaign.goals}</p>
//                                         </div>
//                                     )}
//                                     {campaign.targetAudience && (
//                                         <div>
//                                             <h3 className="font-semibold text-gray-800">Target Audience:</h3>
//                                             <p className="text-gray-700">{campaign.targetAudience}</p>
//                                         </div>
//                                     )}
//                                     {campaign.brandGuidelines && (
//                                         <div>
//                                             <h3 className="font-semibold text-gray-800">Brand Guidelines:</h3>
//                                             <p className="text-gray-700">{campaign.brandGuidelines}</p>
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>
//                         )} */}

//                         {/* Action Button - Only for Influencers */}
//                         {/* {isInfluencer && (
//                             <div className="mt-8 flex justify-end">
//                                 <button className="bg-[#F37321] text-white px-6 py-3 rounded-md hover:bg-[#e0661a] transition-colors font-medium">
//                                     Apply for Campaign
//                                 </button>
//                             </div>
//                         )} */}

//                         {/* Brand Actions */}
//                         {/* {isBrand && (
//                             <div className="mt-8 flex justify-end gap-4">
//                                 <button className="bg-gray-500 text-white px-6 py-3 rounded-md hover:bg-gray-600 transition-colors font-medium">
//                                     Edit Campaign
//                                 </button>
//                                 <button className="bg-red-500 text-white px-6 py-3 rounded-md hover:bg-red-600 transition-colors font-medium">
//                                     Delete Campaign
//                                 </button>
//                             </div>
//                         )} */}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default CampaignDetail;