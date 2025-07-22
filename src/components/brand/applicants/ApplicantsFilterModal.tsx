import React from 'react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CampaignFilters } from '@/lib/types/campaign';
import MultiSelect from "@/components/ui/multiselect";

interface ApplicantsFilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (filters: CampaignFilters) => void;
    onReset: () => void;
    currentFilters: CampaignFilters;
}

interface SelectOption {
    label: string;
    value: string;
}

const NICHE_OPTIONS = [
    "Fashion",
    "Beauty",
    "Lifestyle",
    "Travel",
    "Food",
    "Technology",
    "Gaming",
    "Fitness",
    "Health",
    "Education",
    "Entertainment",
    "Business",
    "Sports",
    "Music",
    "Art",
    "Photography"
];

const ApplicantsFilterModal: React.FC<ApplicantsFilterModalProps> = ({
    isOpen,
    onClose,
    onApply,
    onReset,
    currentFilters,
}) => {
    const [selectedNiches, setSelectedNiches] = React.useState<string[]>(Array.isArray(currentFilters.niche) ? currentFilters.niche : []);

    // Reset local state when modal opens
    React.useEffect(() => {
        setSelectedNiches(Array.isArray(currentFilters.niche) ? currentFilters.niche : []);
    }, [currentFilters.niche, isOpen]);

    const handleApply = () => {
        const newFilters: CampaignFilters = {
            ...currentFilters,
            niche: selectedNiches,
        };
        onApply(newFilters);
        onClose();
    };

    const handleReset = () => {
        setSelectedNiches([]);
        onReset();
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <div className="p-4">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold">Filters</h3>
                        <button
                            onClick={handleReset}
                            className="text-sm text-gray-600 hover:text-gray-900 cursor-pointer"
                        >
                            Reset
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Niche
                            </label>
                            <MultiSelect
                                options={NICHE_OPTIONS.map(niche => ({
                                    label: niche,
                                    value: niche.toLowerCase()
                                }))}
                                value={selectedNiches.map(niche => ({
                                    label: niche.charAt(0).toUpperCase() + niche.slice(1),
                                    value: niche
                                }))}
                                onChange={(selected: SelectOption[]) => setSelectedNiches(selected.map(item => item.value))}
                                placeholder="Select niches..."
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleApply}
                            className="px-4 py-2 text-sm text-white bg-orange-500 rounded-md hover:bg-orange-500/90 cursor-pointer"
                        >
                            Apply Filters
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ApplicantsFilterModal; 