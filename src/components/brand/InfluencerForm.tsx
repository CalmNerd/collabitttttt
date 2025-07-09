// import React from "react";
// import { X } from "lucide-react";

// // Types
// export interface Requirement {
//     id: string;
//     influencerType: 'mega' | 'macro' | 'micro' | 'nano' | '';
//     count: number;
//     paymentMin?: number;
//     paymentMax?: number;
//     negotiate: boolean;
//     reels: boolean;
//     posts: boolean;
//     story: boolean;
//     reelsCount?: number;
//     postsCount?: number;
//     storyCount?: number;
// }

// interface InfluencerFormErrors {
//     type?: string;
//     noOfInfluencers?: string;
//     minimumPayment?: string;
//     maximumPayment?: string;
//     negotiablePayment?: string;
// }

// interface InfluencerFormProps {
//     requirement: Requirement;
//     number: number;
//     color: string;
//     onUpdate: (id: string, updates: Partial<Requirement>) => void;
//     onRemove: (id: string) => void;
//     errors?: InfluencerFormErrors;
// }

// // CustomDropdown (local, for this form)
// interface CustomDropdownProps {
//     value: string;
//     onChange: (value: string) => void;
//     options: { value: string; label: string }[];
//     placeholder: string;
//     className?: string;
// }

// const CustomDropdown: React.FC<CustomDropdownProps> = ({
//     value,
//     onChange,
//     options,
//     placeholder,
//     className = ""
// }) => {
//     const [isOpen, setIsOpen] = React.useState(false);
//     const selectedOption = options.find(option => option.value === value);

//     return (
//         <div className={`relative ${className}`}>
//             <button
//                 type="button"
//                 onClick={() => setIsOpen(!isOpen)}
//                 className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-left flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
//             >
//                 <span className={`text-base ${selectedOption ? 'text-gray-900' : 'text-gray-500'}`}>
//                     {selectedOption ? selectedOption.label : placeholder}
//                 </span>
//                 <svg
//                     className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`}
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                 >
//                     <path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//             </button>

//             {isOpen && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
//                     {options.map((option) => (
//                         <button
//                             key={option.value}
//                             type="button"
//                             onClick={() => {
//                                 onChange(option.value);
//                                 setIsOpen(false);
//                             }}
//                             className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-150 ${value === option.value ? 'bg-blue-50 text-blue-700' : 'text-gray-900'}`}
//                         >
//                             {option.label}
//                         </button>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// };

// // ContentBlock (local, for this form)
// const ContentBlock = ({ title, children, className = "" }: {
//     title: string;
//     children: React.ReactNode;
//     className?: string;
// }) => (
//     <div className={`bg-white rounded-lg border border-gray-200 p-5 ${className}`}>
//         <h3 className="text-lg font-semibold text-gray-800 mb-4 font-['Helvetica']">
//             {title}
//         </h3>
//         {children}
//     </div>
// );

// const InfluencerFormCard: React.FC<InfluencerFormProps> = React.memo(({
//     requirement,
//     number,
//     color,
//     onUpdate,
//     onRemove,
//     // errors = {}
// }) => {
//     const influencerTypeOptions = [
//         { value: "", label: "Select Influencer Type" },
//         { value: "mega", label: "Mega Influencer" },
//         { value: "macro", label: "Macro Influencer" },
//         { value: "micro", label: "Micro Influencer" },
//         { value: "nano", label: "Nano Influencer" },
//     ];

//     const handleInputChange = (field: keyof Requirement, value: any) => {
//         onUpdate(requirement.id, { [field]: value });
//     };

//     return (
//         <div className="relative w-full max-w-[90rem] mx-auto bg-white rounded-md border-2 border-gray-600">
//             <div className="-z-10 absolute top-2 -left-2 w-full h-full bg-gray-600 rounded-md" />

//             {/* Header */}
//             <div
//                 className="px-6 py-5 flex items-center justify-between rounded-md border-b-2 border-b-gray-600"
//                 style={{ backgroundColor: color }}
//             >
//                 <h2 className="text-2xl font-bold font-['Helvetica'] text-gray-800">
//                     Influencer {number}
//                 </h2>
//                 <button
//                     onClick={() => onRemove(requirement.id)}
//                     className="p-2 hover:bg-black/10 rounded-full transition-colors duration-200"
//                 >
//                     <X className="w-6 h-6 text-gray-700" />
//                 </button>
//             </div>

//             {/* Content */}
//             <div className="p-6 space-y-6 bg-gray-50 rounded-md">
//                 {/* Basic Info */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     <ContentBlock title="Influencer Details">
//                         <div className="space-y-4">
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Influencer Type <span className="text-red-500">*</span>
//                                 </label>
//                                 <CustomDropdown
//                                     value={requirement.influencerType}
//                                     onChange={(value) => handleInputChange('influencerType', value)}
//                                     options={influencerTypeOptions}
//                                     placeholder="Select Influencer Type"
//                                     className="border-gray-300"
//                                 />
//                             </div>

//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Number of Influencers <span className="text-red-500">*</span>
//                                 </label>
//                                 <input
//                                     type="number"
//                                     min="0"
//                                     value={requirement.count || ''}
//                                     onChange={(e) => handleInputChange('count', parseInt(e.target.value) || 0)}
//                                     className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
//                                     placeholder="Enter count"
//                                 />
//                             </div>
//                         </div>
//                     </ContentBlock>

//                     <ContentBlock title="Content Requirements">
//                         <div className="space-y-4">
//                             {[
//                                 { key: 'reels', label: 'Reels', countKey: 'reelsCount' },
//                                 { key: 'posts', label: 'Posts', countKey: 'postsCount' },
//                                 { key: 'story', label: 'Stories', countKey: 'storyCount' }
//                             ].map(({ key, label, countKey }) => (
//                                 <div key={key} className="flex items-center space-x-3">
//                                     <div className="flex items-center">
//                                         <input
//                                             id={`${key}-${requirement.id}`}
//                                             type="checkbox"
//                                             checked={requirement[key as keyof Requirement] as boolean || false}
//                                             onChange={(e) => handleInputChange(key as keyof Requirement, e.target.checked)}
//                                             className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
//                                         />
//                                         <label htmlFor={`${key}-${requirement.id}`} className="ml-3 text-sm font-medium text-gray-700 min-w-0 flex-1">
//                                             {label}
//                                         </label>
//                                     </div>

//                                     <input
//                                         type="number"
//                                         min="0"
//                                         value={requirement[countKey as keyof Requirement] as number || ''}
//                                         onChange={(e) => handleInputChange(countKey as keyof Requirement, parseInt(e.target.value) || 0)}
//                                         disabled={!requirement[key as keyof Requirement]}
//                                         className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-200"
//                                         placeholder="0"
//                                     />
//                                 </div>
//                             ))}
//                         </div>
//                     </ContentBlock>
//                 </div>

//                 {/* Payment Section */}
//                 <ContentBlock title="Payment Information">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">
//                                 Payment Range <span className="text-red-500">*</span>
//                             </label>
//                             <div className="flex space-x-3">
//                                 <div className="flex-1">
//                                     <input
//                                         type="number"
//                                         min="0"
//                                         placeholder="Min amount"
//                                         value={requirement.paymentMin || ''}
//                                         onChange={(e) => handleInputChange('paymentMin', parseInt(e.target.value) || undefined)}
//                                         className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
//                                     />
//                                 </div>
//                                 <span className="flex items-center text-gray-500 px-2">to</span>
//                                 <div className="flex-1">
//                                     <input
//                                         type="number"
//                                         min="0"
//                                         placeholder="Max amount"
//                                         value={requirement.paymentMax || ''}
//                                         onChange={(e) => handleInputChange('paymentMax', parseInt(e.target.value) || undefined)}
//                                         className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
//                                     />
//                                 </div>
//                             </div>
//                         </div>

//                         <div className="flex items-center justify-center md:justify-start">
//                             <div className="flex items-center">
//                                 <input
//                                     id={`negotiate-${requirement.id}`}
//                                     type="checkbox"
//                                     checked={requirement.negotiate || false}
//                                     onChange={(e) => handleInputChange('negotiate', e.target.checked)}
//                                     className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
//                                 />
//                                 <label htmlFor={`negotiate-${requirement.id}`} className="ml-3 text-sm font-medium text-gray-700">
//                                     Open to Negotiation
//                                 </label>
//                             </div>
//                         </div>
//                     </div>
//                 </ContentBlock>
//             </div>
//         </div>
//     );
// });

// InfluencerFormCard.displayName = 'InfluencerFormCard';

// export default InfluencerFormCard;
