import { HooBeProfileView } from '@/components/HooBeProfileView';
import { LocalEditButton } from '@/components/LocalEditButton';
import { myProfile } from '@/data/myProfile';

export default function Home() {
  return (
    <div className="relative">
      <LocalEditButton />
      <HooBeProfileView profile={myProfile} />
    </div>
  );
}
