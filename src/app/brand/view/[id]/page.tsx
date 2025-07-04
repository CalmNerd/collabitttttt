"use client";
import { useParams } from 'next/navigation';
import ProfileView from '@/components/shared/profile/ProfileView';

export default function InfluencerViewPage() {
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  return (
    <div>
      <ProfileView influencerId={id} isInfluencerView={true} />
    </div>
  );
}
