import UserMessages from '@/components/shared/messages/UserMessages'
import React, { Suspense } from 'react'

const page = () => {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <UserMessages />
        </Suspense>
    )
}

export default page