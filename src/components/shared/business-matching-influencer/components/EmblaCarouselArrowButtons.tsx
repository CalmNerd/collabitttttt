import React, {
    ComponentPropsWithRef,
    useCallback,
    useEffect,
    useState
  } from 'react'
  import { EmblaCarouselType } from 'embla-carousel'
  import Image from 'next/image'
  
  type UsePrevNextButtonsType = {
    prevBtnDisabled: boolean
    nextBtnDisabled: boolean
    onPrevButtonClick: () => void
    onNextButtonClick: () => void
  }
  
  export const usePrevNextButtons = (
    emblaApi: EmblaCarouselType | undefined
  ): UsePrevNextButtonsType => {
    const [prevBtnDisabled, setPrevBtnDisabled] = useState(true)
    const [nextBtnDisabled, setNextBtnDisabled] = useState(true)
  
    const onPrevButtonClick = useCallback(() => {
      if (!emblaApi) return
      emblaApi.scrollPrev()
    }, [emblaApi])
  
    const onNextButtonClick = useCallback(() => {
      if (!emblaApi) return
      emblaApi.scrollNext()
    }, [emblaApi])
  
    const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
      setPrevBtnDisabled(!emblaApi.canScrollPrev())
      setNextBtnDisabled(!emblaApi.canScrollNext())
    }, [])
  
    useEffect(() => {
      if (!emblaApi) return
  
      onSelect(emblaApi)
      emblaApi.on('reInit', onSelect).on('select', onSelect)
    }, [emblaApi, onSelect])
  
    return {
      prevBtnDisabled,
      nextBtnDisabled,
      onPrevButtonClick,
      onNextButtonClick
    }
  }
  
  type PropType = ComponentPropsWithRef<'button'>
  
  export const PrevButton: React.FC<PropType> = (props) => {
    const { children, disabled, ...restProps } = props
  
    return (
      <button
        className={`rounded-full cursor-pointer border border-[#2B3D41] bg-white p-2 sm:p-3 transition-opacity ${
          disabled ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-50"
        }`}
        type="button"
        disabled={disabled}
        {...restProps}
      >
        <Image 
          src="/Business/rightarrow.svg" 
          className="rotate-180 w-4 h-4 sm:w-6 sm:h-6" 
          alt="previous" 
          width={24} 
          height={24} 
        />
        {children}
      </button>
    )
  }
  
  export const NextButton: React.FC<PropType> = (props) => {
    const { children, disabled, ...restProps } = props
  
    return (
      <button
        className={`rounded-full cursor-pointer border border-[#2B3D41] bg-white p-2 sm:p-3 transition-opacity ${
          disabled ? "opacity-30 cursor-not-allowed" : "hover:bg-gray-50"
        }`}
        type="button"
        disabled={disabled}
        {...restProps}
      >
        <Image 
          src="/Business/rightarrow.svg" 
          className="w-4 h-4 sm:w-6 sm:h-6" 
          alt="next" 
          width={24} 
          height={24} 
        />
        {children}
      </button>
    )
  }
  