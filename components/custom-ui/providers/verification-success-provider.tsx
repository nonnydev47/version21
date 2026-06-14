'use client'

import { VerificationSuccessModal } from '@/app/(routes)/circles/_components/createModals/verification-success-modal'
import { useRootUser } from '@/hooks/useRootUser';
import { useUser } from '@/hooks/use-auth';
import { useEffect, useState } from 'react'

const VerificationSuccessProvider = () => {
  const [open, setOpen] = useState(false);
  const { isSignedIn, isLoaded } = useUser();
  const { rootUser, isLoading, mutateRootUser } = useRootUser();

  useEffect(() => {
    // Wait for both Clerk and SWR to load
    if (!isLoaded || isLoading) return;

    // Don't show modal if user is not signed in
    if (!isSignedIn || !rootUser) {
      setOpen(false);
      return;
    }

    // Check if we should show the modal
    const shouldShowModal =
      rootUser.verificationStatus !== 'not_started' &&
      !rootUser.hasSeenVerifiedModal;

    if (shouldShowModal) {
      // Wait before showing the modal
      const timer = setTimeout(() => {
        setOpen(true);
      }, 30000);

      // Cleanup timer if component unmounts or dependencies change
      return () => clearTimeout(timer);
    } else {
      setOpen(false);
    }
  }, [isLoaded, isLoading, isSignedIn, rootUser]);

  const handleModalClose = async (isOpen: boolean) => {
    setOpen(isOpen);

    // If modal is being closed (isOpen is false), mark as seen
    if (!isOpen && open) {
      try {
        await fetch('/api/mark-verification/seen-modal', {
          method: 'POST',
          cache: "no-store",
        });

        // Mutate the SWR cache to update the UI immediately
        mutateRootUser();
      } catch (error) {
        console.error('Failed to mark verification modal as seen:', error);
      }
    }
  };

  // Don't render anything if user is not signed in or data is loading
  if (!isLoaded || isLoading || !isSignedIn || !rootUser) {
    return null;
  }

  return (
    <VerificationSuccessModal
      setStatusModalOpen={handleModalClose}
      statusMessage={rootUser.verificationStatus || 'not_started'}
      statusModalOpen={open}
      page={'provider'}
    />
  )
}

export default VerificationSuccessProvider