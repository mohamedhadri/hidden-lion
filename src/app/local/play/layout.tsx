import { MuteButton } from '@/components/ui/MuteButton';

export default function LocalPlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MuteButton />
      {children}
    </>
  );
}
