import { MuteButton } from '@/components/ui/MuteButton';

export default function OnlineGameLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MuteButton />
      {children}
    </>
  );
}
