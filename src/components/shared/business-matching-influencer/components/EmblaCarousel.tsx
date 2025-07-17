import React, { useEffect, useState } from 'react'
import { EmblaOptionsType } from 'embla-carousel'
import {
    PrevButton,
    NextButton,
    usePrevNextButtons
} from './EmblaCarouselArrowButtons'
import useEmblaCarousel from 'embla-carousel-react'
import { Influencer } from "@/types/influencer"
import Cards, { CardSkeleton } from "@/components/shared/Marketplace/Cards"

type PropType = {
    influencers: (Influencer & { matchScore?: number })[]
    options?: EmblaOptionsType
    loading?: boolean
    removingInfluencerId?: number | null
    onInfluencerAddedToCart?: (influencerId: number) => void
}

const EmblaCarousel: React.FC<PropType> = (props) => {
    const { influencers, options, loading, removingInfluencerId, onInfluencerAddedToCart } = props
    const [emblaRef, emblaApi] = useEmblaCarousel(options)
    const [collapsingInfluencerId, setCollapsingInfluencerId] = useState<number | null>(null)

    const {
        prevBtnDisabled,
        nextBtnDisabled,
        onPrevButtonClick,
        onNextButtonClick
    } = usePrevNextButtons(emblaApi)

    // Reinitialize the carousel when the influencers list changes
    useEffect(() => {
        if (emblaApi) {
            emblaApi.reInit()
        }
    }, [emblaApi, influencers.length])

    // Handle the two-phase animation when an influencer is being removed
    useEffect(() => {
        if (removingInfluencerId) {
            // Phase 1: Fade out (300ms)
            // Phase 2: Collapse width (200ms) - starts after fade out
            const collapseTimer = setTimeout(() => {
                setCollapsingInfluencerId(removingInfluencerId)
            }, 300) // Start collapse after fade out

            return () => clearTimeout(collapseTimer)
        } else {
            setCollapsingInfluencerId(null)
        }
    }, [removingInfluencerId])

    const getCardClassName = (influencerId: number) => {
        const isRemoving = removingInfluencerId === influencerId
        const isCollapsing = collapsingInfluencerId === influencerId

        let className = "flex-none transition-all ease-in-out duration-300 py-2"

        if (isCollapsing) {
            // Phase 2: Collapse width and margin
            className += " w-0 px-0 opacity-0 duration-200"
        } else if (isRemoving) {
            // Phase 1: Fade out and scale
            className += " w-80 px-2 opacity-0 scale-95 translate-x-4 duration-300"
        } else {
            // Normal state
            className += " w-80 px-2 opacity-100 scale-100 translate-x-0 duration-300"
        }

        return className
    }

    return (
        <section className="relative w-full">
            <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex">
                    {loading ? (
                        // Show skeleton loader while loading
                        Array.from({ length: 4 }).map((_, index) => (
                            <div key={`skeleton-${index}`} className="flex-none w-80 px-2">
                                <CardSkeleton />
                            </div>
                        ))
                    ) : (
                        influencers.map((influencer) => (
                            <div
                                key={influencer.influencerId}
                                className={getCardClassName(influencer.influencerId)}
                            >
                                <div className="cursor-pointer">
                                    <Cards
                                        influencer={influencer}
                                        onCartSuccess={onInfluencerAddedToCart ? () => onInfluencerAddedToCart(influencer.influencerId) : undefined}
                                    />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="flex items-center justify-center pt-4 sm:pt-8 gap-3 sm:gap-5">
                <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
                <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
            </div>
        </section>
    )
}

export default EmblaCarousel