export const INFLUENCER_COLORS = {
  nano: '#10B981',    // Green
  micro: '#3B82F6',   // Blue
  macro: '#F59E0B',   // Amber
  mega: '#EF4444'     // Red
} as const;

export const INFLUENCER_THRESHOLDS = {
  nano: { min: 1000, max: 10000 },
  micro: { min: 10001, max: 100000 },
  macro: { min: 100001, max: 1000000 },
  mega: { min: 1000000, max: Infinity }
} as const;

// if needed 
export const INFLUENCER_TYPES = {
    nano: {
        name: 'Nano',
        color: '#10B981', // green
        minFollowers: 1000,
        maxFollowers: 10000,
    },
    micro: {
        name: 'Micro',
        color: '#3B82F6', // blue
        minFollowers: 10000,
        maxFollowers: 100000,
    },
    macro: {
        name: 'Macro',
        color: '#F59E0B', // yellow
        minFollowers: 100000,
        maxFollowers: 1000000,
    },
    mega: {
        name: 'Mega',
        color: '#EF4444', // red
        minFollowers: 1000000,
        maxFollowers: Infinity,
    },
} as const;

// export const INFLUENCER_TYPES = {
//     nano: {
//         name: 'Nano',
//         color: '#10B981', // green
//         minFollowers: 1000,
//         maxFollowers: 10000,
//     },
//     micro: {
//         name: 'Micro',
//         color: '#3B82F6', // blue
//         minFollowers: 10000,
//         maxFollowers: 100000,
//     },
//     macro: {
//         name: 'Macro',
//         color: '#F59E0B', // yellow
//         minFollowers: 100000,
//         maxFollowers: 1000000,
//     },
//     mega: {
//         name: 'Mega',
//         color: '#EF4444', // red
//         minFollowers: 1000000,
//         maxFollowers: Infinity,
//     },
// } as const;