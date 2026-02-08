import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface AgeVerificationDialogProps {
  onVerified: () => void;
  onCancel: () => void;
}

export default function AgeVerificationDialog({ onVerified, onCancel }: AgeVerificationDialogProps) {
  const [confirmed, setConfirmed] = useState(false);

  const handleVerify = () => {
    if (confirmed) {
      onVerified();
    }
  };

  return (
    <AlertDialog open={true}>
      <AlertDialogContent className="border-2 border-foreground">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-black text-2xl">Age Verification Required</AlertDialogTitle>
          <AlertDialogDescription className="font-bold">
            This room contains content intended for adults. You must be 18 years or older to participate.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="flex items-center space-x-2 py-4">
          <Checkbox
            id="age-confirm"
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
          />
          <Label htmlFor="age-confirm" className="font-bold cursor-pointer">
            I confirm that I am 18 years of age or older
          </Label>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} className="font-bold">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleVerify} disabled={!confirmed} className="font-bold">
            Verify & Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
