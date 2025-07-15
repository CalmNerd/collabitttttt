"use client"

import type React from "react"
import { useState } from "react"
import { ChevronLeft, Plus, X } from "lucide-react"
import Link from "next/link"
import { randomPastelColorGenerator } from "@/lib/utils"
import MultipleSelector from "../ui/multiselect"
import { toast } from "react-hot-toast"
import { useCreateCampaign } from "@/hooks/useCreateCampaign"
import { usePathname } from "next/navigation"

type ContentType = "Instagram Reels" | "Instagram Posts" | "Instagram Stories"

interface ContentRequirement {
    name: ContentType
    value: number
}

type InfluencerType = "nano" | "micro" | "macro" | "mega"

interface InfluencerCategory {
    name: string
    type: InfluencerType | ""
    noOfInfluencers: number
    minimumPayment: number
    maximumPayment: number
    negotiablePayment: boolean
    contentRequirements: ContentRequirement[]
}

interface FormData {
    name: string
    niche: string[]
    description: string
    collaborationType: "paid" | "barter" | "both"
    startDate: string
    endDate: string
    influencerCategories: InfluencerCategory[]
}

const NICHE_OPTIONS = [
    "Lifestyle",
    "Technology",
    "Fashion",
    "Food",
    "Travel",
    "Fitness",
    "Beauty",
    "Gaming",
    "Music",
    "Sports",
    "Education",
    "Business",
]

const INFLUENCER_TYPES = [
    { value: "nano" as const, label: "Nano Influencers" },
    { value: "micro" as const, label: "Micro Influencers" },
    { value: "macro" as const, label: "Macro Influencers" },
    { value: "mega" as const, label: "Mega Influencers" },
] as const

const CONTENT_TYPES = [
    { name: "Instagram Reels" as const, key: "reels" },
    { name: "Instagram Posts" as const, key: "posts" },
    { name: "Instagram Stories" as const, key: "stories" },
] as const

const CustomDropdown = ({
    value,
    onChange,
    options,
    placeholder,
    className = "",
    usedTypes = new Set<string>(),
}: {
    value: string
    onChange: (value: InfluencerType | "") => void
    options: { value: InfluencerType | ""; label: string }[]
    placeholder: string
    className?: string
    usedTypes?: Set<string>
}) => {
    const [isOpen, setIsOpen] = useState(false)
    const selectedOption = options.find((option) => option.value === value)

    // Filter out used types except for the currently selected one
    const availableOptions = options.filter(option =>
        option.value === "" || // Always keep the placeholder option
        option.value === value || // Keep the currently selected option
        !usedTypes.has(option.value) // Keep options that haven't been used
    )

    return (
        <div className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white border border-[#696979] px-4 py-3 text-left flex items-center justify-between cursor-pointer focus:outline-none  transition-all duration-200"
            >
                <span className={`text-base ${selectedOption ? "text-gray-900" : "text-gray-500"}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <svg
                    className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-[#696979] max-h-60 overflow-auto">
                    {availableOptions.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                                onChange(option.value)
                                setIsOpen(false)
                            }}
                            className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-150 ${value === option.value ? "bg-blue-50 text-blue-700" : "text-gray-900"}`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

// Content Block Component
const ContentBlock = ({
    title,
    children,
    className = "",
}: {
    title?: string
    children: React.ReactNode
    className?: string
}) => (
    <div className={`${className}`}>
        {title && <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>}
        {children}
    </div>
)

export default function LaunchCampaign() {
    const { createCampaign, checkCampaignName, isLoading } = useCreateCampaign()
    const [formData, setFormData] = useState<FormData>({
        name: "",
        niche: [],
        description: "",
        collaborationType: "paid",
        startDate: "",
        endDate: "",
        influencerCategories: [
            {
                name: "",
                type: "" as InfluencerType | "",
                noOfInfluencers: 0,
                minimumPayment: 0,
                maximumPayment: 0,
                negotiablePayment: false,
                contentRequirements: [],
            },
        ],
    })

    const [errors, setErrors] = useState<Record<string, string>>({})
    const [colors, setColors] = useState<string[]>([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isCheckingName, setIsCheckingName] = useState(false)
    const currentRoute = usePathname().split("/")[1]

    // Initialize colors
    useState(() => {
        if (colors.length === 0) {
            setColors([randomPastelColorGenerator()])
        }
    })

    // Add debounce function with proper typing
    const debounce = <T extends (...args: any[]) => any>(func: T, wait: number) => {
        let timeout: NodeJS.Timeout
        return (...args: Parameters<T>) => {
            clearTimeout(timeout)
            timeout = setTimeout(() => func(...args), wait)
        }
    }

    // Debounced function to check campaign name
    const checkName = debounce(async (name: string) => {
        if (name.trim()) {
            setIsCheckingName(true)
            try {
                const response = await checkCampaignName(name)
                if (response.success && response.data.hasSimilarCampaigns) {
                    setErrors(prev => ({
                        ...prev,
                        name: `Campaign name "${name}" is already in use. Please choose a different name.`
                    }))
                } else {
                    setErrors(prev => {
                        const newErrors = { ...prev }
                        delete newErrors.name
                        return newErrors
                    })
                }
            } catch (error) {
                console.error("Error checking campaign name:", error)
            } finally {
                setIsCheckingName(false)
            }
        }
    }, 500)

    const clearForm = () => {
        setFormData({
            name: "",
            niche: [],
            description: "",
            collaborationType: "paid",
            startDate: "",
            endDate: "",
            influencerCategories: [
                {
                    name: "",
                    type: "" as InfluencerType | "",
                    noOfInfluencers: 0,
                    minimumPayment: 0,
                    maximumPayment: 0,
                    negotiablePayment: false,
                    contentRequirements: [],
                },
            ],
        })
        setErrors({})
        setColors([randomPastelColorGenerator()])
    }

    const validateForm = () => {
        const newErrors: Record<string, string> = {}

        // Campaign validation
        if (!formData.name.trim()) {
            newErrors.name = "Campaign name is required"
        } else if (errors.name) { // If there's an existing name error (from API check)
            newErrors.name = errors.name
        }
        if (formData.niche.length === 0) newErrors.niche = "At least one niche is required"
        if (!formData.description.trim()) newErrors.description = "Description is required"
        else if (formData.description.length < 200) newErrors.description = "Description must be at least 200 characters"
        if (!formData.startDate) newErrors.startDate = "Start date is required"
        if (!formData.endDate) newErrors.endDate = "End date is required"

        // Date validation - check if end date is before start date
        if (formData.startDate && formData.endDate) {
            const startDate = new Date(formData.startDate)
            const endDate = new Date(formData.endDate)
            if (endDate < startDate) {
                newErrors.endDate = "End date cannot be before start date"
            }
        }

        // Influencer validation
        formData.influencerCategories.forEach((influencer, index) => {
            if (!influencer.type) newErrors[`influencer_${index}_type`] = "Influencer type is required"
            if (!influencer.noOfInfluencers || influencer.noOfInfluencers <= 0) {
                newErrors[`influencer_${index}_count`] = "Number of influencers is required"
            }
            if (!influencer.minimumPayment || influencer.minimumPayment <= 0) {
                newErrors[`influencer_${index}_minPayment`] = "Minimum payment is required"
            }
            if (!influencer.maximumPayment || influencer.maximumPayment <= 0) {
                newErrors[`influencer_${index}_maxPayment`] = "Maximum payment is required"
            }
            if (
                influencer.maximumPayment > 0 &&
                influencer.minimumPayment > 0 &&
                influencer.maximumPayment === influencer.minimumPayment
            ) {
                newErrors[`influencer_${index}_range`] = "Maximum and minimum payment cannot be the same"
            } else if (
                influencer.maximumPayment > 0 &&
                influencer.minimumPayment > 0 &&
                influencer.maximumPayment < influencer.minimumPayment
            ) {
                newErrors[`influencer_${index}_range`] = "Maximum payment must be greater than minimum payment"
            }

            // Add content requirement validation
            if (influencer.contentRequirements.length === 0) {
                newErrors[`influencer_${index}_content`] = "At least one content type is required"
            } else {
                const hasValidContent = influencer.contentRequirements.some(content => content.value > 0)
                if (!hasValidContent) {
                    newErrors[`influencer_${index}_content`] = "At least one content type with value greater than 0 is required"
                }
            }
        })

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const clearError = (field: string) => {
        if (errors[field]) {
            setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[field]
                return newErrors
            })
        }
    }

    const clearInfluencerError = (index: number, field: string) => {
        const errorKey = `influencer_${index}_${field}`
        if (errors[errorKey]) {
            setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[errorKey]
                return newErrors
            })
        }
    }

    const updateInfluencerContent = (influencerIndex: number, contentType: ContentType, value: number, checked: boolean) => {
        setFormData((prev) => {
            const updatedCategories = prev.influencerCategories.map((inf, i) => {
                if (i === influencerIndex) {
                    const existingContent = inf.contentRequirements.filter((c) => c.name !== contentType)
                    const newContent = checked && value > 0 ? [{ name: contentType, value }] : []
                    return {
                        ...inf,
                        contentRequirements: [...existingContent, ...newContent],
                    }
                }
                return inf
            })

            // Check content requirements validation
            const currentInfluencer = updatedCategories[influencerIndex]
            const hasValidContent = currentInfluencer.contentRequirements.some(content => content.value > 0)

            if (hasValidContent) {
                clearInfluencerError(influencerIndex, "content")
            } else {
                setErrors(prev => ({
                    ...prev,
                    [`influencer_${influencerIndex}_content`]: "At least one content type with value greater than 0 is required"
                }))
            }

            return {
                ...prev,
                influencerCategories: updatedCategories,
            }
        })
    }

    const updateInfluencer = (index: number, field: string, value: any) => {
        setFormData((prev) => {
            const updatedCategories = prev.influencerCategories.map((inf, i) => {
                if (i === index) {
                    const updatedInf = { ...inf, [field]: value }

                    // Live validation for payment range
                    if (field === "minimumPayment" || field === "maximumPayment") {
                        if (!updatedInf.minimumPayment || updatedInf.minimumPayment <= 0) {
                            setErrors(prevErrors => ({
                                ...prevErrors,
                                [`influencer_${index}_minPayment`]: "Minimum payment is required"
                            }))
                        } else {
                            clearInfluencerError(index, "minPayment")
                        }

                        if (!updatedInf.maximumPayment || updatedInf.maximumPayment <= 0) {
                            setErrors(prevErrors => ({
                                ...prevErrors,
                                [`influencer_${index}_maxPayment`]: "Maximum payment is required"
                            }))
                        } else {
                            clearInfluencerError(index, "maxPayment")
                        }

                        // Only check range if both values are present and greater than 0
                        if (updatedInf.minimumPayment > 0 && updatedInf.maximumPayment > 0) {
                            if (updatedInf.minimumPayment === updatedInf.maximumPayment) {
                                setErrors(prevErrors => ({
                                    ...prevErrors,
                                    [`influencer_${index}_range`]: "Maximum and minimum payment cannot be the same"
                                }))
                            } else if (updatedInf.maximumPayment < updatedInf.minimumPayment) {
                                setErrors(prevErrors => ({
                                    ...prevErrors,
                                    [`influencer_${index}_range`]: "Maximum payment must be greater than minimum payment"
                                }))
                            } else {
                                clearInfluencerError(index, "range")
                            }
                        }
                    }

                    // Validate other fields
                    if (field === "type") {
                        if (!value) {
                            setErrors(prevErrors => ({
                                ...prevErrors,
                                [`influencer_${index}_type`]: "Influencer type is required"
                            }))
                        } else {
                            clearInfluencerError(index, "type")
                        }
                    }

                    if (field === "noOfInfluencers") {
                        if (!value || value <= 0) {
                            setErrors(prevErrors => ({
                                ...prevErrors,
                                [`influencer_${index}_count`]: "Number of influencers is required"
                            }))
                        } else {
                            clearInfluencerError(index, "count")
                        }
                    }

                    return updatedInf
                }
                return inf
            })
            return {
                ...prev,
                influencerCategories: updatedCategories,
            }
        })
    }

    const addInfluencer = () => {
        // Check if we've reached the maximum number of influencer types
        if (formData.influencerCategories.length >= INFLUENCER_TYPES.length) {
            toast.error("Maximum number of influencer types reached");
            return;
        }

        const color = randomPastelColorGenerator()
        setColors((prev) => [...prev, color])
        setFormData((prev) => ({
            ...prev,
            influencerCategories: [
                ...prev.influencerCategories,
                {
                    name: "",
                    type: "" as InfluencerType | "",
                    noOfInfluencers: 0,
                    minimumPayment: 0,
                    maximumPayment: 0,
                    negotiablePayment: false,
                    contentRequirements: [],
                },
            ],
        }))
    }

    const removeInfluencer = (index: number) => {
        if (formData.influencerCategories.length > 1) {
            setFormData((prev) => ({
                ...prev,
                influencerCategories: prev.influencerCategories.filter((_, i) => i !== index),
            }))
            setColors((prev) => prev.filter((_, i) => i !== index))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (validateForm()) {
            // Update influencer names based on type and ensure all types are valid
            const finalData = {
                ...formData,
                influencerCategories: formData.influencerCategories.map((inf) => ({
                    ...inf,
                    name: INFLUENCER_TYPES.find((t) => t.value === inf.type)?.label || inf.name,
                    type: inf.type as InfluencerType // This is safe because validateForm ensures type is not empty
                })),
            }
            try {
                const response = await createCampaign(finalData)

                if (response.success) {
                    setIsModalOpen(true)
                    clearForm()
                    // toast.success("Campaign created successfully!")
                } else {
                    throw new Error(response.error || "Failed to create campaign")
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred"
                console.error("Error creating campaign:", errorMessage)
                toast.error(errorMessage)
            }
        }
    }

    // Update the campaign name change handler
    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newName = e.target.value
        setFormData(prev => ({ ...prev, name: newName }))
        if (newName.trim()) {
            checkName(newName)
        } else {
            setErrors(prev => ({ ...prev, name: "Campaign name is required" }))
        }
    }

    return (
        <div className="flex flex-col justify-center max-w-[90rem] mx-auto w-full items-center gap-5 py-14 px-8">
            {/* Back Button */}
            <div className="flex justify-start items-start w-full">
                <button className="border items-center border-[#2C3E42] px-4 py-2 hover:scale-105 transition-all duration-100 delay-100 ease-linear flex gap-2">
                    <Link href="/" className="flex w-full items-center gap-2">
                        <ChevronLeft className="w-5" />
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

            <form onSubmit={handleSubmit} className="w-full space-y-8">
                {/* Campaign Details Form */}
                <div className="mt-3 w-full relative border border-gray-600 rounded-lg bg-white">
                    <div className="-z-10 absolute top-2 -left-2 w-full h-full rounded-lg bg-gray-600" />
                    <div className="pb-4 p-6 bg-orange-100 border-b rounded-lg border-b-gray-600">
                        <h2 className="text-2xl font-bold uppercase text-zinc-700">Campaign Details</h2>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Campaign Name */}
                        <div>
                            <p className="text-gray-700 text-xl font-medium leading-normal">
                                Campaign Name <span className="text-red-500">*</span>
                            </p>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={handleNameChange}
                                    className="mt-2 w-full px-4 py-3 text-lg border border-[#696979] focus:outline-none transition-all duration-200"
                                />
                                {isCheckingName && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
                                    </div>
                                )}
                            </div>
                            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                        </div>

                        {/* Niche Selection */}
                        <div>
                            <p className="text-gray-700 text-xl font-medium leading-normal mb-2">
                                Add Niche <span className="text-red-500">*</span>
                            </p>
                            <div className="relative">
                                <MultipleSelector
                                    className="p-2 rounded-none border-[#696979] text-black focus:outline-none transition-all duration-200"
                                    value={formData.niche.map((niche) => ({ value: niche, label: niche }))}
                                    onChange={(options) => {
                                        const newNiches = options.map((opt) => opt.value)
                                        setFormData((prev) => ({
                                            ...prev,
                                            niche: newNiches
                                        }))
                                        if (newNiches.length > 0) {
                                            clearError("niche")
                                        } else {
                                            setErrors(prev => ({
                                                ...prev,
                                                niche: "At least one niche is required"
                                            }))
                                        }
                                    }}
                                    defaultOptions={NICHE_OPTIONS.map((niche) => ({ value: niche, label: niche }))}
                                    placeholder="Select Niches"
                                />
                            </div>
                            {errors.niche && <p className="text-red-500 text-sm mt-1">{errors.niche}</p>}
                        </div>

                        {/* Campaign Description */}
                        <div className="mt-5 md:col-span-1">
                            <p className="text-gray-700 text-xl font-medium leading-normal">
                                Campaign Description <span className="text-red-500">*</span>
                            </p>
                            <textarea
                                value={formData.description}
                                onChange={(e) => {
                                    const descriptionValue = e.target.value
                                    setFormData((prev) => ({ ...prev, description: descriptionValue }))
                                    if (descriptionValue.trim() && descriptionValue.length >= 200) {
                                        clearError("description")
                                    } else {
                                        setErrors(prev => ({
                                            ...prev,
                                            description: descriptionValue.trim()
                                                ? "Description must be at least 200 characters"
                                                : "Description is required"
                                        }))
                                    }
                                }}
                                rows={4}
                                className="mt-1 block px-4 py-3 text-lg w-full focus:outline-none border border-[#696979] transition-all duration-200"
                            />
                            <div className="flex justify-between text-sm mt-1">
                                {errors.description && <p className="text-red-500">{errors.description}</p>}
                                <p className="text-gray-500">{formData.description.length}/200</p>
                            </div>
                        </div>

                        {/* Collaboration Type and Dates */}
                        <div className="md:col-span-1 space-y-8">
                            <div>
                                <p className="text-gray-700 text-xl font-medium leading-normal">
                                    Type of Collaboration <span className="text-red-500">*</span>
                                </p>
                                <div className="flex mt-2">
                                    {["paid", "barter", "both"].map((type) => (
                                        <label key={type} className="flex items-center mr-4">
                                            <input
                                                type="radio"
                                                name="collaborationType"
                                                value={type}
                                                checked={formData.collaborationType === type}
                                                onChange={(e) => setFormData((prev) => ({ ...prev, collaborationType: e.target.value as "paid" | "barter" | "both" }))}
                                                className="focus:ring-indigo-500 h-5 w-5 text-indigo-600 border-gray-300"
                                            />
                                            <p className="ml-2 text-lg font-normal text-zinc-500 leading-snug">
                                                {type.charAt(0).toUpperCase() + type.slice(1)}
                                            </p>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="flex gap-4 w-full">
                                <div className="flex flex-col w-1/2">
                                    <p className="text-gray-700 text-xl font-medium leading-normal">
                                        Start Date <span className="text-red-500">*</span>
                                    </p>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={(e) => {
                                            const newStartDate = e.target.value;
                                            const today = new Date().toISOString().split('T')[0];

                                            if (newStartDate < today) {
                                                setErrors(prev => ({
                                                    ...prev,
                                                    startDate: "Start date cannot be in the past"
                                                }));
                                                return;
                                            }

                                            setFormData((prev) => ({ ...prev, startDate: newStartDate }))

                                            if (newStartDate) {
                                                clearError("startDate")
                                                // Check end date validation when start date changes
                                                if (formData.endDate) {
                                                    const startDate = new Date(newStartDate)
                                                    const endDate = new Date(formData.endDate)
                                                    if (endDate < startDate) {
                                                        setErrors(prev => ({
                                                            ...prev,
                                                            endDate: "End date cannot be before start date"
                                                        }))
                                                    } else {
                                                        clearError("endDate")
                                                    }
                                                }
                                            } else {
                                                setErrors(prev => ({
                                                    ...prev,
                                                    startDate: "Start date is required"
                                                }))
                                            }
                                        }}
                                        className="mt-1 w-full border bg-white font-normal text-zinc-500 leading-snug px-4 py-3 focus:outline-none text-lg border-[#696979] transition-all duration-200"
                                    />
                                    {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>}
                                </div>
                                <div className="flex flex-col w-1/2">
                                    <p className="text-gray-700 text-xl font-medium leading-normal">
                                        End Date <span className="text-red-500">*</span>
                                    </p>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        min={formData.startDate || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => {
                                            const newEndDate = e.target.value;
                                            const today = new Date().toISOString().split('T')[0];

                                            if (newEndDate < today) {
                                                setErrors(prev => ({
                                                    ...prev,
                                                    endDate: "End date cannot be in the past"
                                                }));
                                                return;
                                            }

                                            setFormData((prev) => ({ ...prev, endDate: newEndDate }))

                                            if (newEndDate) {
                                                if (formData.startDate) {
                                                    const startDate = new Date(formData.startDate)
                                                    const endDate = new Date(newEndDate)
                                                    if (endDate < startDate) {
                                                        setErrors(prev => ({
                                                            ...prev,
                                                            endDate: "End date cannot be before start date"
                                                        }))
                                                    } else {
                                                        clearError("endDate")
                                                    }
                                                } else {
                                                    clearError("endDate")
                                                }
                                            } else {
                                                setErrors(prev => ({
                                                    ...prev,
                                                    endDate: "End date is required"
                                                }))
                                            }
                                        }}
                                        className="mt-1 w-full border bg-white font-normal text-zinc-500 leading-snug px-4 py-3 focus:outline-none text-lg border-[#696979] transition-all duration-200"
                                    />
                                    {errors.endDate && <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Influencer Cards */}
                {formData.influencerCategories.map((influencer, index) => (
                    <div key={index} className="relative w-full max-w-[90rem] mx-auto bg-white border border-gray-600 rounded-lg">
                        <div className="-z-10 absolute top-2 -left-2 w-full h-full rounded-lg bg-gray-600" />
                        {/* Header */}
                        <div
                            className="px-6 py-5 flex items-center justify-between border-b rounded-lg border-b-gray-600"
                            style={{ backgroundColor: colors[index] || randomPastelColorGenerator() }}
                        >
                            <h2 className="text-2xl font-bold text-gray-800">Influencer {index + 1}</h2>
                            {formData.influencerCategories.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeInfluencer(index)}
                                    className="p-2 hover:bg-black/10 rounded-full transition-colors cursor-pointer duration-200"
                                >
                                    <X className="w-6 h-6 text-gray-700" />
                                </button>
                            )}
                        </div>
                        {/* Content */}
                        <div className="p-6 space-y-6 rounded-lg">
                            {/* Basic Info */}
                            <div className="flex flex-col gap-6">
                                <ContentBlock>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <div className="max-w-[24rem] w-full">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Influencer Type <span className="text-red-500">*</span>
                                            </label>
                                            <CustomDropdown
                                                value={influencer.type}
                                                onChange={(value) => {
                                                    if (value) {
                                                        updateInfluencer(index, "type", value)
                                                    }
                                                }}
                                                options={[
                                                    { value: "" as const, label: "Select Influencer Type" },
                                                    ...INFLUENCER_TYPES
                                                ]}
                                                placeholder="Select Influencer Type"
                                                className="border-gray-300"
                                                usedTypes={new Set(
                                                    formData.influencerCategories
                                                        .filter((cat, i) => i !== index && cat.type) // Exclude current influencer
                                                        .map(cat => cat.type)
                                                )}
                                            />
                                            {errors[`influencer_${index}_type`] && (
                                                <p className="text-red-500 text-sm mt-1">{errors[`influencer_${index}_type`]}</p>
                                            )}
                                        </div>
                                        <div className="max-w-[24rem] w-full">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Number of Influencers <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={influencer.noOfInfluencers || ""}
                                                onChange={(e) =>
                                                    updateInfluencer(index, "noOfInfluencers", Number.parseInt(e.target.value) || 0)
                                                }
                                                className="w-full px-4 py-3 border border-[#696979] focus:outline-none transition-all duration-200 text-lg"
                                                placeholder="Enter count"
                                            />
                                            {errors[`influencer_${index}_count`] && (
                                                <p className="text-red-500 text-sm mt-1">{errors[`influencer_${index}_count`]}</p>
                                            )}
                                        </div>
                                    </div>
                                </ContentBlock>
                                <ContentBlock>
                                    <div className="flex flex-col mb-2">
                                        <h3 className="text-sm text-gray-800">Content <span className="text-red-500">*</span></h3>
                                    </div>
                                    <div className="flex flex-wrap gap-4">
                                        {CONTENT_TYPES.map((contentType) => {
                                            const existingContent = influencer.contentRequirements.find((c) => c.name === contentType.name)
                                            const isChecked = !!existingContent
                                            const value = existingContent?.value || 0

                                            return (
                                                <div key={contentType.key} className="flex items-center space-x-3">
                                                    <div className="flex items-center">
                                                        <input
                                                            id={`${contentType.key}-${index}`}
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={(e) => {
                                                                updateInfluencerContent(
                                                                    index,
                                                                    contentType.name,
                                                                    e.target.checked ? 1 : 0,
                                                                    e.target.checked
                                                                )
                                                            }}
                                                            className="h-5 w-5 cursor-pointer accent-black border-gray-300 rounded"
                                                        />
                                                        <label
                                                            htmlFor={`${contentType.key}-${index}`}
                                                            className="ml-3 text-sm font-medium text-gray-700 min-w-0 flex-1"
                                                        >
                                                            {contentType.name.replace("Instagram ", "")}
                                                        </label>
                                                    </div>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={isChecked ? value : ""}
                                                        onChange={(e) =>
                                                            updateInfluencerContent(
                                                                index,
                                                                contentType.name,
                                                                Number.parseInt(e.target.value) || 0,
                                                                isChecked,
                                                            )
                                                        }
                                                        disabled={!isChecked}
                                                        className="w-20 px-1.5 py-1 border border-[#696979] text-lg focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-200"
                                                        placeholder="0"
                                                    />
                                                </div>
                                            )
                                        })}
                                    </div>
                                    {errors[`influencer_${index}_content`] && (
                                        <p className="text-red-500 text-sm mt-1">{errors[`influencer_${index}_content`]}</p>
                                    )}
                                </ContentBlock>
                            </div>
                            {/* Payment Section */}
                            <ContentBlock>
                                <div className="flex flex-col mb-6">
                                    <h3 className="text-sm text-gray-800">Payment Information <span className="text-red-500">*</span></h3>
                                </div>
                                <div className="flex flex-col sm:flex-row justify-start max-w-xl gap-6">
                                    {/* Minimum Payment */}
                                    <div className="flex flex-col gap-2 items-start w-full">
                                        {/* <label className="text-sm ">Minimum <span className="text-red-500">*</span> </label> */}
                                        <div className="relative border w-full px-4 py-4 border-[#bfc3c7] bg-white flex flex-col items-center justify-center">
                                            <div className="absolute bg-[#F2F8F9] -top-[14px] p-1 left-4 text-sm text-gray-500 font-normal">Minimum</div>

                                            <div className="flex items-start w-full">
                                                <span className="text-lg text-gray-500 font-normal mr-1">Rs:</span>
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    pattern="[0-9,]*"
                                                    value={influencer.minimumPayment ? influencer.minimumPayment.toLocaleString("en-IN") : ""}
                                                    onChange={e => {
                                                        // Remove commas and parse
                                                        const raw = e.target.value.replace(/,/g, "");
                                                        const val = Number.parseInt(raw) || 0;
                                                        updateInfluencer(index, "minimumPayment", val);
                                                    }}
                                                    className="text-lg text-start font-normal border-none outline-none w-32 text-center"
                                                    style={{ boxShadow: 'none' }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    {/* Maximum Payment */}
                                    <div className="flex flex-col items-start gap-2 w-full">
                                        {/* <label className="text-sm ">Maximum <span className="text-red-500">*</span> </label> */}
                                        <div className="relative border w-full border-[#bfc3c7] bg-white flex flex-col items-center justify-center px-4 py-4 ">
                                            <div className="absolute bg-[#F2F8F9] -top-[14px] p-1 left-4 text-sm text-gray-500 font-normal">Maximum</div>

                                            <div className="flex items-start w-full">
                                                <span className="text-lg text-gray-500 font-normal mr-1">Rs:</span>
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    pattern="[0-9,]*"
                                                    value={influencer.maximumPayment ? influencer.maximumPayment.toLocaleString("en-IN") : ""}
                                                    onChange={e => {
                                                        const raw = e.target.value.replace(/,/g, "");
                                                        const val = Number.parseInt(raw) || 0;
                                                        updateInfluencer(index, "maximumPayment", val);
                                                    }}
                                                    className="text-lg text-start font-normal border-none outline-none w-32 text-center"
                                                    style={{ boxShadow: 'none' }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* <div className="flex flex-col items-start justify-center w-full gap-2">
                                        <label className="text-sm ">Negotiation </label>
                                    </div> */}

                                </div>
                                {(errors[`influencer_${index}_minPayment`] || errors[`influencer_${index}_maxPayment`] || errors[`influencer_${index}_range`]) && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors[`influencer_${index}_minPayment`] || errors[`influencer_${index}_maxPayment`] || errors[`influencer_${index}_range`]}
                                    </p>
                                )}

                                <div className="flex items-center py-5 w-full">
                                    {/* <div className="flex items-center py-5 w-full"> */}
                                    <input
                                        id={`negotiate-${index}`}
                                        type="checkbox"
                                        checked={influencer.negotiablePayment || false}
                                        onChange={(e) => updateInfluencer(index, "negotiablePayment", e.target.checked)}
                                        className="h-5 w-5 cursor-pointer accent-black border-gray-300 rounded"
                                    />
                                    <label htmlFor={`negotiate-${index}`} className="ml-3 text-sm font-medium text-gray-700 whitespace-nowrap">
                                        Negotiation
                                    </label>
                                    {/* </div> */}
                                </div>


                            </ContentBlock>
                        </div>
                    </div>
                ))}

                {/* Action Buttons */}
                <div className="mx-auto w-full py-6">
                    <div className="flex flex-col items-start mb-4 gap-5 w-full ">
                        <div className="flex flex-col gap-2">
                            <button
                                type="button"
                                onClick={addInfluencer}
                                className="flex items-center gap-x-2 px-4 py-2 cursor-pointer text-orange-500 border border-orange-500 text-xl font-medium leading-normal focus:outline-none active:text-white hover:text-white hover:bg-orange-500 transition duration-150 ease-in-out"
                            >
                                <Plus />
                                Add Influencer Detail
                            </button>
                            <p className="text-sm text-gray-600">
                                {INFLUENCER_TYPES.length - formData.influencerCategories.length} influencer form{INFLUENCER_TYPES.length - formData.influencerCategories.length === 1 ? '' : 's'} remaining
                            </p>
                        </div>
                        <div className="w-full h-[1px] bg-gray-200" />
                        <div className="flex justify-between border-gray-200 w-full mt-4 ">
                            <button
                                type="button"
                                onClick={clearForm}
                                className="text-xl cursor-pointer border px-6 py-2 border-gray-900 font-medium leading-normal text-gray-600 hover:text-gray-800 focus:outline-none focus:underline transition duration-150 ease-in-out"
                            >
                                Clear All
                            </button>
                            <button
                                type="submit"
                                className={`px-6 py-2 cursor-pointer border border-transparent text-xl font-medium leading-normal transition duration-150 ease-in-out ${isLoading
                                    ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                                    : "text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:border-orange-800 focus:ring-orange active:bg-orange-800"
                                    }`}
                                disabled={isLoading}
                            >
                                {isLoading ? "Launching..." : "Launch Campaign"}
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* Success Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 max-w-sm w-full mx-4 transform transition-all scale-100 opacity-100">
                        <div className="text-center">
                            {/* Success Icon */}
                            <div className="mx-auto flex items-center justify-center h-12 w-12 bg-green-100 mb-4">
                                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            {/* Success Message */}
                            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-8">Campaign Created Successfully!</h3>
                            {/* Buttons */}
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="mt-4 w-full cursor-pointer inline-flex justify-center border border-transparent px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:text-sm"
                            >
                                Create New Campaign
                            </button>
                            <Link href={`/${currentRoute}`}
                                className="mt-4 w-full cursor-pointer inline-flex justify-center border border-transparent px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:text-sm"
                            >
                                Home
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
